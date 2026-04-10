import {afterAll, beforeAll, describe, expect, it} from "bun:test";
import {DataSource} from "typeorm";
import {Test, TestingModule} from "@nestjs/testing";

import {type MemberRepository} from "@src/application/member/required/member-repository";
import {Member} from "@src/domain/member/member";
import {INestApplication, Module} from "@nestjs/common";
import {QueryFailedError} from "typeorm";
import {TypeOrmModule} from "@nestjs/typeorm";
import {ConfigModule} from "@nestjs/config";
import {MemberDetail} from "@src/domain/member/member-detail";
import {MemberStatus} from "@src/domain/member/member-status";
import {MemberRepositoryLive} from "@src/adapter/persistence/member-repository-live";
import {MEMBER_REPOSITORY} from "@src/common/tokens";
import {createMemberRegisterRequest, createPasswordEncoder} from "@test/domain/member/member-fixture";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            url: process.env.DATABASE_URL,
            synchronize: true,
            dropSchema: true,
            entities: [Member, MemberDetail],
        }),
        TypeOrmModule.forFeature([Member, MemberDetail]),
    ],
    providers: [
        {
            provide: MEMBER_REPOSITORY,
            useFactory: (dataSource: DataSource) => new MemberRepositoryLive(dataSource.getRepository(Member)),
            inject: [DataSource],
        },
    ],
})
class TestModule {
}

describe("MemberRepository 인터페이스 테스트", () => {
    let memberRepository: MemberRepository;
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [TestModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        memberRepository = moduleFixture.get<MemberRepository>(MEMBER_REPOSITORY);
        await app.init();
    });

    afterAll(async () => {
        if (app) {
            await app.close();
        }
    });

    it("회원을 생성하고 저장하면 ID가 부여된다", async () => {
        const member = Member.register(
            createMemberRegisterRequest("unique-test@example.com"),
            createPasswordEncoder(),
        );
        await memberRepository.save(member);
        expect(member.getId()).toBeDefined();

        const found = await memberRepository.findById(member.getId());
        if (!found) throw new Error("Member not found");

        expect(found.getStatus()).toBe(MemberStatus.PENDING);
        expect(found.getDetail().getRegisteredAt()).toBeDefined();
    })

    it("중복 이메일 저장 시 실패해야 한다", async () => {
        const email = "test@test.com";

        const member: Member = Member.register(
            createMemberRegisterRequest(email),
            createPasswordEncoder(),
        );
        await memberRepository.save(member);

        const member2: Member = Member.register(
            createMemberRegisterRequest(email),
            createPasswordEncoder(),
        );

        expect(memberRepository.save(member2)).rejects.toThrow(QueryFailedError);
    })
})
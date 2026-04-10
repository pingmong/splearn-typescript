import {afterAll, beforeAll, beforeEach, describe, expect, it} from "bun:test";
import {Test, TestingModule} from "@nestjs/testing";
import {HttpStatus, INestApplication, ValidationPipe} from "@nestjs/common";
import {DataSource} from "typeorm";
import request from "supertest";

import {AppModule} from "@src/app.module";
import {EMAIL_SENDER, MEMBER_REPOSITORY, PASSWORD_ENCODER} from "@src/common/tokens";
import {emailSender, passwordEncoder} from "@test/splearn-test-configuration";
import {createMemberRegisterRequest} from "@test/domain/member/member-fixture";
import {MemberStatus} from "@src/domain/member/member-status";
import {MemberModifyService} from "@src/application/member/member-modify.service";
import type {MemberRepository} from "@src/application/member/required/member-repository";

describe("MemberApi", () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let memberRegister: MemberModifyService;
    let memberRepository: MemberRepository;

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(EMAIL_SENDER)
            .useClass(emailSender)
            .overrideProvider(PASSWORD_ENCODER)
            .useClass(passwordEncoder)
            .compile();

        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({whitelist: true, forbidNonWhitelisted: true}));
        await app.init();

        dataSource = module.get<DataSource>(DataSource);
        memberRegister = module.get<MemberModifyService>(MemberModifyService);
        memberRepository = module.get<MemberRepository>(MEMBER_REPOSITORY);
    });

    afterAll(async () => {
        await dataSource.destroy();
        await app.close();
    });

    beforeEach(async () => {
        await dataSource.synchronize(true);
    });

    it("회원 등록에 성공한다", async () => {
        const req = createMemberRegisterRequest();

        const result = await request(app.getHttpServer())
            .post("/api/members")
            .send(req)
            .expect(HttpStatus.CREATED);

        expect(result.body.memberId).toBeDefined();
        expect(result.body.email).toBe(req.email);

        const member = await memberRepository.findById(result.body.memberId);

        expect(member).toBeDefined();
        expect(member!.getEmail().getAddress()).toBe(req.email);
        expect(member!.getNickname()).toBe(req.nickname);
        expect(member!.getStatus()).toBe(MemberStatus.PENDING);
    });

    it("이메일이 중복된 경우 회원 등록에 실패한다", async () => {
        await memberRegister.register(createMemberRegisterRequest());

        await request(app.getHttpServer())
            .post("/api/members")
            .send(createMemberRegisterRequest())
            .expect(HttpStatus.CONFLICT);


    })
});
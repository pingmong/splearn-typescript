import {Test, TestingModule} from "@nestjs/testing";
import {DataSource} from "typeorm";
import {describe, beforeAll, afterAll, beforeEach, it, expect} from "bun:test";
import {MemberModifyService} from "@src/application/member/member-modify.service";
import {MemberQueryService} from "@src/application/member/member-query.service";
import {createMemberRegisterRequest} from "@test/domain/member/member-fixture";
import {IllegalArgumentException} from "@src/common/error/exception";
import {AppModule} from "@src/app.module";
import {EMAIL_SENDER, MEMBER_FINDER, PASSWORD_ENCODER} from "@src/common/tokens";
import {emailSender, passwordEncoder} from "@test/splearn-test-configuration";

describe("MemberFinder", () => {
    let module: TestingModule;
    let memberRegister: MemberModifyService;
    let memberFinder: MemberQueryService;
    let dataSource: DataSource;

    beforeAll(async () => {
        module = await Test.createTestingModule({
            imports: [AppModule],
        })
        .overrideProvider(EMAIL_SENDER)
        .useClass(emailSender)
        .overrideProvider(PASSWORD_ENCODER)
        .useClass(passwordEncoder)
        .compile();

        memberRegister = module.get<MemberModifyService>(MemberModifyService);
        memberFinder = module.get<MemberQueryService>(MEMBER_FINDER);
        dataSource = module.get<DataSource>(DataSource);
    });

    afterAll(async () => {
        await dataSource.destroy();
        await module.close();
    });

    beforeEach(async () => {
        await dataSource.synchronize(true);
    });

    it("회원을 조회할 수 있다", async () => {
        const member = await memberRegister.register(createMemberRegisterRequest());

        const found = await memberFinder.find(member.getId());

        expect(found.getId()).toBe(member.getId());
    });

    it("존재하지 않는 회원 조회 시 실패한다", async () => {
        expect(memberFinder.find(999)).rejects.toThrow(IllegalArgumentException);
    });
});
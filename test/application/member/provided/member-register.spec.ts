import {Test, TestingModule} from "@nestjs/testing";
import {DataSource} from "typeorm";
import {afterAll, beforeAll, beforeEach, describe, expect, it} from "bun:test";
import {MemberModifyService} from "@src/application/member/member-modify.service";
import {createMemberRegisterRequest} from "@test/domain/member/member-fixture";
import {DuplicateEmailException, DuplicateProfileException} from "@src/common/error/exception";
import {AppModule} from "@src/app.module";
import {EMAIL_SENDER, PASSWORD_ENCODER} from "@src/common/tokens";
import {emailSender, passwordEncoder} from "@test/splearn-test-configuration";
import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import {validate, ValidationError} from "class-validator";
import {MemberStatus} from "@src/domain/member/member-status";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";

describe("MemberService", () => {
    let module: TestingModule;
    let memberRegister: MemberModifyService;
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
        dataSource = module.get<DataSource>(DataSource);
    });

    afterAll(async () => {
        await dataSource.destroy();
        await module.close();
    });

    beforeEach(async () => {
        await dataSource.synchronize(true);
    });

    const registerMember = async (email?: string) => {
        return memberRegister.register(createMemberRegisterRequest(email));
    };

    it("정의되어야 한다", () => {
        expect(memberRegister).toBeDefined();
    });

    it("새로운 회원을 성공적으로 등록해야 한다", async () => {
        const result = await memberRegister.register(createMemberRegisterRequest("unique-user@naver.com"));

        expect(result.getId()).toBeDefined();
        expect(result.getId()).toBeGreaterThan(0);
    });


    it("중복된 이메일로 등록 실패", async () => {
        const request = createMemberRegisterRequest("duplicate-test@naver.com");
        await memberRegister.register(request);

        expect(memberRegister.register(createMemberRegisterRequest("duplicate-test@naver.com"))
        ).rejects.toThrow(DuplicateEmailException);
    });

    it("잘못된 형식의 요청은 validation 에러를 발생시킨다", async () => {
        const invalidRequest = new MemberRegisterRequest(
            "invalid-email-format",
            "mong",
            "short",
        );

        const errors: ValidationError[] = await validate(invalidRequest);

        expect(errors.length).toEqual(3);
        expect(memberRegister.register(invalidRequest)).rejects.toThrow();
    })

    it("activate 메서드는 회원을 활성화 상태로 변경해야 한다", async () => {
        const member = await memberRegister.register(createMemberRegisterRequest());

        member.activate();

        expect(member.isActive()).toBe(true);

        expect(member.getStatus()).toEqual(MemberStatus.ACTIVE);
        expect(member.getDetail().getActivatedAt()).not.toBeNull();
    })

    it("deactivate 메서드는 회원을 비활성화 상태로 변경해야 한다", async () => {
        const member = await memberRegister.register(createMemberRegisterRequest());

        member.activate();
        expect(member.isActive()).toBe(true);

        member.deactivate();
        expect(member.isActive()).toBe(false);

        expect(member.getStatus()).toEqual(MemberStatus.DEACTIVATED);
        expect(member.getDetail().getDeactivatedAt()).not.toBeNull();
    })

    it("updateInfo 메서드는 회원의 정보를 수정해야 한다", async () => {
        const member = await registerMember();

        await memberRegister.activate(member.getId());

        const updated = await memberRegister.updateInfo(
            member.getId(),
            new MemberInfoUpdateRequest("pingmong", "mong", "자기소개"),
        );

        expect(updated.getDetail().getProfile().address).toEqual("mong");
    })

    it("updateInfo 프로필 중복 검증", async () => {
        const member = await registerMember();
        await memberRegister.activate(member.getId());
        await memberRegister.updateInfo(
            member.getId(),
            new MemberInfoUpdateRequest("mongmong", "pingmong0421", "자기소개"),
        );

        const member2 = await registerMember("toby2@splearn.app");
        await memberRegister.activate(member2.getId());

        // member2는 기존의 member와 같은 프로필 주소를 사용할 수 없다
        expect(
            memberRegister.updateInfo(member2.getId(), new MemberInfoUpdateRequest("pingmong", "pingmong0421", "자기소개")),
        ).rejects.toThrow(DuplicateProfileException);

        // 다른 프로필 주소로는 변경 가능
        await memberRegister.updateInfo(member2.getId(), new MemberInfoUpdateRequest("pingmong", "pingmong0422", "자기소개"));

        // 기존 프로필 주소를 바꾸는 것도 가능
        await memberRegister.updateInfo(member.getId(), new MemberInfoUpdateRequest("pingmong", "pingmong0421", "자기소개"));

        // 프로필 주소를 제거하는 것도 가능
        await memberRegister.updateInfo(member.getId(), new MemberInfoUpdateRequest("pingmong", "", "자기소개"));

        // 프로필 주소 중복는 허용하지 않음
        expect(
            memberRegister.updateInfo(member.getId(), new MemberInfoUpdateRequest("pingmong", "pingmong0422", "자기소개")),
        ).rejects.toThrow(DuplicateProfileException);
    })
});
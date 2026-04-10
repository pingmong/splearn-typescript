import {it, expect, beforeEach, describe} from "bun:test";

import {IllegalArgumentException, IllegalStateException} from "@src/common/error/exception";

import {Member} from "@src/domain/member/member";
import {MemberStatus} from "@src/domain/member/member-status";
import {PasswordEncoder} from "@src/domain/member/password-encoder";
import {createMemberRegisterRequest, createPasswordEncoder} from "@test/domain/member/member-fixture";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";

let member: Member;
let passwordEncoder: PasswordEncoder;

beforeEach(() => {
    passwordEncoder = createPasswordEncoder();
    const registerRequest = createMemberRegisterRequest();
    member = Member.register(registerRequest, passwordEncoder);
})


describe("Member 도메인 테스트", () => {
    it("Member 생성 시 상태는 PENDING이어야 한다", () => {
        expect(member.getStatus()).toBe(MemberStatus.PENDING);
        expect(member.getDetail().getRegisteredAt()).not.toBeNull()
    });

    it("register에 null 값이 전달되면 에러를 던져야 한다", () => {
        const invalidRequest = { email: null as any, nickname: 'nayeon', password: 'password' };
        expect(() => Member.register(invalidRequest, passwordEncoder)).toThrow(IllegalArgumentException);
    });

    it("activate 호출 시 상태가 ACTIVE로 변경되어야 한다", () => {
        expect(member.getDetail().getActivatedAt()).toBeUndefined();

        member.activate();

        expect(member.getStatus()).toBe(MemberStatus.ACTIVE);
        expect(member.getDetail().getActivatedAt()).not.toBeNull();
    });

    it("회원 상태가 PENDING이 아닐 때 activate하면 에러를 던져야 한다", () => {
        member.activate();

        expect(() => member.activate()).toThrow(IllegalStateException);
    });

    it("deactivate 호출 시 상태가 DEACTIVATED로 변경되어야 한다", () => {
        member.activate();

        member.deactivate();

        expect(member.getStatus()).toBe(MemberStatus.DEACTIVATED);
        expect(member.getDetail().getDeactivatedAt()).not.toBeNull();
    });

    it("회원 상태가 ACTIVE가 아닐 때 deactivate하면 에러를 던져야 한다", () => {
        expect(() => member.deactivate()).toThrow(IllegalStateException);

        member.activate();
        member.deactivate();

        expect(() => member.deactivate()).toThrow(IllegalStateException);
    });

    it("비밀번호가 올바르게 인코딩되어 저장되어야 한다", () => {
        expect(member.verifyPassword("verySecret", passwordEncoder)).toBe(true);
        expect(member.verifyPassword("hello", passwordEncoder)).toBe(false);
    })

    it("비밀번호를 변경할 수 있어야 한다", () => {
        member.changePassword("newSecret", passwordEncoder);

        expect(member.verifyPassword("newSecret", passwordEncoder)).toBe(true);
    })

    it("isActive 메서드는 회원이 활성 상태인지 확인할 수 있어야 한다", () => {
        expect(member.isActive()).toBe(false);

        member.activate();

        expect(member.isActive()).toBe(true);

        member.deactivate();

        expect(member.isActive()).toBe(false);
    })

    it("유효하지 않은 이메일 형식은 에러를 던져야 한다", () => {
        expect(() => Member.register(createMemberRegisterRequest("invalid email"), passwordEncoder))
            .toThrow()

        Member.register({ email: "mong@naver.com", nickname: "mong", password: "secret" }, passwordEncoder);
    })

    it("updateInfo", () => {
        member.activate()

        const request = new MemberInfoUpdateRequest("ping", "mong", "introduce");
        member.updateInfo(request);

        expect(member.getNickname()).toEqual(request.nickname);
        expect(member.getDetail().getProfile().getAddress()).toEqual(request.profileAddress);
        expect(member.getDetail().getIntroduction()).toEqual(request.introduction)
    })

    it("updateInfo fail", () => {
        expect(() => {
            const request = new MemberInfoUpdateRequest("pingmong", "mong", "자기소개");
            member.updateInfo(request);
        }).toThrow(IllegalStateException);
    })
})


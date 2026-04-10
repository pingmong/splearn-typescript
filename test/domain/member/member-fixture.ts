import {Member} from "@src/domain/member/member";
import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import {PasswordEncoder} from "@src/domain/member/password-encoder";

export function createPasswordEncoder(): PasswordEncoder {
    const passwordEncoder: PasswordEncoder = {
        encode: (password: string): string => password.toUpperCase(),
        matches: (
            password: string,
            passwordHash: string
        ): boolean => passwordEncoder.encode(password) === passwordHash,
    };
    return passwordEncoder;
}

export function createMember(email?: string): Member {
    return Member.register(createMemberRegisterRequest(email), createPasswordEncoder());
}

export function createMemberRegisterRequest(email?: string): MemberRegisterRequest {
    if(email) {
        return new MemberRegisterRequest(email, "PingMong", "verySecret");
    }

    return new MemberRegisterRequest("mong@naver.com", "PingMong", "verySecret");

}


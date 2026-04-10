import type {MemberFinder} from "@src/application/member/provided/member-finder";
import {Member} from "@src/domain/member/member";
import {IllegalArgumentException} from "@src/common/error/exception";
import {Inject} from "@nestjs/common";
import {EMAIL_SENDER, MEMBER_REPOSITORY, PASSWORD_ENCODER} from "@src/common/tokens";
import type {MemberRepository} from "@src/application/member/required/member-repository";
import type {EmailSender} from "@src/application/member/required/email-sender";
import type {PasswordEncoder} from "@src/domain/member/password-encoder";

export class MemberQueryService implements MemberFinder {
    constructor(
        @Inject(MEMBER_REPOSITORY)
        private readonly memberRepository: MemberRepository,
        @Inject(EMAIL_SENDER)
        private readonly emailSender: EmailSender,
        @Inject(PASSWORD_ENCODER)
        private readonly passwordEncoder: PasswordEncoder,
    ) {
    }

    async find(memberId: number): Promise<Member> {
        const member = await this.memberRepository.findById(memberId);
        if (!member) {
            throw new IllegalArgumentException(`회원을 찾을 수 없습니다. id: ${memberId}`);
        }
        return member;
    }
}
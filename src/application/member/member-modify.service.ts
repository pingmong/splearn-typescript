import {Inject, Injectable} from "@nestjs/common";
import type {MemberRegister} from "@src/application/member/provided/member-register";
import {Member} from "@src/domain/member/member";
import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import type {MemberRepository} from "@src/application/member/required/member-repository";
import type {EmailSender} from "@src/application/member/required/email-sender";
import type {PasswordEncoder} from "@src/domain/member/password-encoder";
import {Email} from "@src/domain/shared/email";
import {DuplicateEmailException, DuplicateProfileException} from "@src/common/error/exception";
import {MEMBER_REPOSITORY, EMAIL_SENDER, PASSWORD_ENCODER, MEMBER_FINDER} from "@src/common/tokens";
import type {MemberFinder} from "@src/application/member/provided/member-finder";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";
import {Profile} from "@src/domain/member/profile";

@Injectable()
export class MemberModifyService implements MemberRegister {
    constructor(
        @Inject(MEMBER_REPOSITORY)
        private readonly memberRepository: MemberRepository,
        @Inject(EMAIL_SENDER)
        private readonly emailSender: EmailSender,
        @Inject(PASSWORD_ENCODER)
        private readonly passwordEncoder: PasswordEncoder,
        @Inject(MEMBER_FINDER)
        private readonly memberFinder: MemberFinder,
    ) {
    }

    async register(registerRequest: MemberRegisterRequest): Promise<Member> {

        await this.checkDuplicateEmail(new Email(registerRequest.email));

        const member: Member = Member.register(
            registerRequest,
            this.passwordEncoder
        );

        await this.memberRepository.save(member);

        await this.sendWelcomeEmail(member);

        return member;
    }

    async activate(memberId: number): Promise<void> {
        const member = await this.memberFinder.find(memberId)
        member.activate();
        await this.memberRepository.save(member);
    }

    async deactivate(memberId: number): Promise<void> {
        const member = await this.memberFinder.find(memberId)
        member.deactivate();
        await this.memberRepository.save(member);
    }

    async updateInfo(memberId: number, updateRequest: MemberInfoUpdateRequest): Promise<Member> {
        const member = await this.memberFinder.find(memberId);

        await this.checkDuplicateProfile(member, updateRequest.profileAddress);

        member.updateInfo(updateRequest);

        return this.memberRepository.save(member);
    }

    private async checkDuplicateProfile(member: Member, profileAddress: string): Promise<void> {
        if (!profileAddress) return;

        const currentProfile = member.getDetail().getProfile();
        if (currentProfile !== null && currentProfile.getAddress() === profileAddress) return;

        if (await this.memberRepository.findByProfile(new Profile(profileAddress))) {
            throw new DuplicateProfileException(`이미 사용중인 프로필 주소입니다: ${profileAddress}`);
        }
    }

    async sendWelcomeEmail(member: Member): Promise<void> {
        this.emailSender.send(
            member.getEmail(),
            "등록을 완료해주세요",
            "아래 링크를 클릭해서 등록을 완료해 주세요.",
        );
    }

    async checkDuplicateEmail(email: Email): Promise<void> {
        if (await this.memberRepository.findByEmail(email)) {
            throw new DuplicateEmailException(`이미 사용중인 이메일입니다: ${email.getAddress()}`);
        }
    }
}
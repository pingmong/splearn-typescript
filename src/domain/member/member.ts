import {Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn} from "typeorm";

import {IllegalArgumentException} from "@src/common/error/exception";
import {Assert} from "@src/common/util/assert";
import {Email} from "@src/domain/shared/email";
import {MemberDetail} from "@src/domain/member/member-detail";
import {MemberStatus} from "@src/domain/member/member-status";
import {PasswordEncoder} from "@src/domain/member/password-encoder";
import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";

@Entity()
export class Member {
    @PrimaryGeneratedColumn()
    private id: number;

    @Column(() => Email, {prefix: false})
    private email: Email;

    @Column({
        length: 100,
        nullable: false,
    })
    private nickname: string;

    @Column({
        length: 200,
        nullable: false,
    })
    private passwordHash: string;

    @Column({
        type: "enum",
        enum: MemberStatus,
        default: MemberStatus.PENDING,
    })
    private status: MemberStatus;

    @OneToOne(() => MemberDetail,
        {
            cascade: ["insert", "update", "remove"],
            eager: true,
        })
    @JoinColumn({ name: "detail_id" })
    private detail: MemberDetail;


    static register(
        registerRequest: MemberRegisterRequest,
        passwordEncoder: PasswordEncoder,
    ): Member {
        if (!registerRequest.email || !registerRequest.nickname || !registerRequest.password) {
            throw new IllegalArgumentException("email, nickname, password는 null일 수 없습니다");
        }

        const email = new Email(registerRequest.email);

        const member = new Member();

        member.email = email;
        member.nickname = registerRequest.nickname;
        member.passwordHash = passwordEncoder.encode(registerRequest.password);

        member.status = MemberStatus.PENDING;

        member.detail = MemberDetail.create();

        return member;
    }

    public getId(): number {
        return this.id;
    }

    public getEmail(): Email {
        return this.email;
    }

    public getDetail(): MemberDetail {
        return this.detail;
    }

    public getStatus(): MemberStatus {
        return this.status;
    }

    public getNickname() {
        return this.nickname;
    }

    public activate(): void {
        Assert.state(this.status === MemberStatus.PENDING, "PENDING 상태가 아닙니다");

        this.status = MemberStatus.ACTIVE;
        this.detail.activate();
    }

    public deactivate(): void {
        Assert.state(this.status === MemberStatus.ACTIVE, "ACTIVE 상태가 아닙니다");

        this.status = MemberStatus.DEACTIVATED;
        this.detail.deactivate();
    }

    public verifyPassword(password: string, passwordEncoder: PasswordEncoder) {
        return passwordEncoder.matches(password, this.passwordHash);
    }

    public updateInfo(updateRequest: MemberInfoUpdateRequest) {
        Assert.state(this.status === MemberStatus.ACTIVE, "등록 완료 상태가 아니면 정보를 변경할 수 없습니다.");

        this.nickname = updateRequest.nickname;

        this.detail.updateInfo(updateRequest);
    }

    public changePassword(password: string, passwordEncoder: PasswordEncoder) {
        this.passwordHash = passwordEncoder.encode(password);
    }

    public isActive() {
        return this.status === MemberStatus.ACTIVE;
    }

}
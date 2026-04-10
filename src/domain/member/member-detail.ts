import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

import {Assert} from "@src/common/util/assert";
import {Profile} from "@src/domain/member/profile";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";
import {IllegalArgumentException} from "@src/common/error/exception";

@Entity()
export class MemberDetail {
    @PrimaryGeneratedColumn()
    private detailId: number;

    @Column({
        name: 'profile_address',
        type: 'varchar',
        nullable: true,
        unique: true,
        length: 20,
        transformer: {
            to: (value: Profile | null) => (value ? value.getAddress() : null),
            from: (value: string | null) => (value ? new Profile(value) : null),
        },
    })
    private profile: Profile;

    @Column({
        nullable: true,
        type: "text",
    })
    private introduction: string;

    @Column({
        type: "timestamp",
        nullable: false
    })
    private registeredAt: Date;

    @Column({
        type: "timestamp",
        nullable: true
    })
    private activatedAt: Date;

    @Column({
        type: "timestamp",
        nullable: true
    })
    private deactivatedAt: Date;

    static create(): MemberDetail {
        const memberDetail = new MemberDetail();
        memberDetail.registeredAt = new Date();
        return memberDetail;
    }

    getProfile() {
        return this.profile;
    }

    getRegisteredAt(): Date {
        return this.registeredAt;
    }

    getActivatedAt(): Date {
        return this.activatedAt;
    }

    getDeactivatedAt(): Date {
        return this.deactivatedAt;
    }

    getIntroduction() {
        return this.introduction;
    }

    activate(): void {
        Assert.isTrue(this.activatedAt == null, "이미 activatedAt은 설정되었습니다");

        this.activatedAt = new Date();
    }

    deactivate(): void {
        Assert.isTrue(this.deactivatedAt == null, "이미 deactivatedAt은 설정되었습니다");

        this.deactivatedAt = new Date();
    }

    updateInfo(updateRequest: MemberInfoUpdateRequest) {
        this.profile = new Profile(updateRequest.profileAddress);
        if (updateRequest.introduction == null) {
            throw new IllegalArgumentException("introduction은 null일 수 없습니다");
        }
        this.introduction = updateRequest.introduction;
    }
}
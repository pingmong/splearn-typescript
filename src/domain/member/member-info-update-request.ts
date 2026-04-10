import { IsNotEmpty, IsString, Length, MaxLength } from "class-validator";

export class MemberInfoUpdateRequest {
    @IsString()
    @Length(5, 20)
    readonly nickname: string;

    @IsNotEmpty()
    @MaxLength(15)
    readonly profileAddress: string;

    @IsNotEmpty()
    readonly introduction: string;

    constructor(nickname: string, profileAddress: string, introduction: string) {
        this.nickname = nickname;
        this.profileAddress = profileAddress;
        this.introduction = introduction;
    }
}
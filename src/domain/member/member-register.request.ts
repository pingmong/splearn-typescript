import {IsEmail, IsString, Length} from "class-validator";

export class MemberRegisterRequest {

    @IsEmail({}, { message: 'email 형식이 아닙니다' })
    public readonly email: string;

    @IsString()
    @Length(5, 20, { message: 'nickname은 8~20자여야 합니다' })
    public readonly nickname: string;

    @IsString()
    @Length(8, 100, { message: 'password는 8~100자여야 합니다' })
    public readonly password: string;

    constructor(email: string, nickname: string, password: string) {
        this.email = email;
        this.nickname = nickname;
        this.password = password;
    }
}
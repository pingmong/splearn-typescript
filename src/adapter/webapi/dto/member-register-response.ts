import {Member} from "@src/domain/member/member";

export class MemberRegisterResponse {
    constructor(
        readonly memberId: number,
        readonly email: string,
    ) {}

    static of(member: Member): MemberRegisterResponse {
        return new MemberRegisterResponse(
            member.getId(),
            member.getEmail().getAddress(),
        );
    }
}
import {Body, Controller, Inject, Post} from "@nestjs/common";
import type {MemberRegister} from "@src/application/member/provided/member-register";
import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import {MemberRegisterResponse} from "@src/adapter/webapi/dto/member-register-response";
import {MEMBER_REGISTER} from "@src/common/tokens";
import {Member} from "@src/domain/member/member";

@Controller()
export class MemberApi {
    constructor(
        @Inject(MEMBER_REGISTER)
        private readonly memberRegister: MemberRegister
    ) {
    }

    @Post("api/members")
    async register(
        @Body() request: MemberRegisterRequest
    ): Promise<MemberRegisterResponse> {
        const member: Member = await this.memberRegister.register(request);

        return MemberRegisterResponse.of(member);
    }
}
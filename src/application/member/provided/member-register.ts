import {MemberRegisterRequest} from "@src/domain/member/member-register.request";
import {Member} from "@src/domain/member/member";
import {MemberInfoUpdateRequest} from "@src/domain/member/member-info-update-request";

/*
    회원의 등록과 관련된 기능을 제공한다
*/
export interface MemberRegister {
    register(registerRequest: MemberRegisterRequest): Promise<Member>;

    activate(memberId: number): Promise<void>;

    deactivate(memberId: number);

    updateInfo(memberId: number, memberInfoUpdateRequest: MemberInfoUpdateRequest): Promise<Member>;
}



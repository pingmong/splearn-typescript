import {Member} from "@src/domain/member/member";

/*
    회원 정보를 조회하는 기능을 제공한다
*/
export interface MemberFinder {
    find(memberId: number): Promise<Member>;
}
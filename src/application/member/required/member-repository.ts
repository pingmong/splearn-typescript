import {Member} from "@src/domain/member/member";
import {Email} from "@src/domain/shared/email";
import {Injectable} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {Profile} from "@src/domain/member/profile";

/*
    회원 정보를 저장하거나 조회한다
*/
export interface MemberRepository {
    save(member: Member): Promise<Member>;

    findByEmail(email: Email): Promise<Member | undefined>;

    findById(memberId: number): Promise<Member | undefined>;

    findByProfile(profile: Profile): Promise<Member | undefined>;
};



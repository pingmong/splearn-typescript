import {Injectable} from "@nestjs/common";
import {MemberRepository} from "@src/application/member/required/member-repository";
import {InjectRepository} from "@nestjs/typeorm";
import {Member} from "@src/domain/member/member";
import {Repository} from "typeorm";
import {Email} from "@src/domain/shared/email";
import {Profile} from "@src/domain/member/profile";

@Injectable()
export class MemberRepositoryLive implements MemberRepository {
    constructor(
        @InjectRepository(Member)
        private readonly memberRepository: Repository<Member>,
    ) {
    }

    async findById(memberId: number): Promise<Member | undefined> {
        return await this.memberRepository
            .createQueryBuilder("member")
            .leftJoinAndSelect("member.detail", "detail")
            .where("member.id = :id", {id: memberId})
            .getOne() ?? undefined;
    }

    async save(member: Member): Promise<Member> {
        return this.memberRepository.save(member);
    }

    async findByEmail(email: Email): Promise<Member | undefined> {
        const members = await this.memberRepository.find();
        const member = members.find(m => m.getEmail().equals(email));
        return member ?? undefined;
    }

    async findByProfile(profile: Profile): Promise<Member | undefined> {
        return await this.memberRepository
            .createQueryBuilder("member")
            .leftJoinAndSelect("member.detail", "detail")
            .where("detail.profile_address = :address", { address: profile.getAddress() })
            .getOne() ?? undefined;
    }
}
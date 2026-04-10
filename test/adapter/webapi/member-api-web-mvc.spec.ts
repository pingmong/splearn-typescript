import {afterAll, beforeAll, describe, expect, it, mock} from "bun:test";
import {Test, TestingModule} from "@nestjs/testing";
import {HttpStatus, INestApplication, ValidationPipe} from "@nestjs/common";
import request from "supertest";

import {MemberApi} from "@src/adapter/webapi/member-api";
import {MEMBER_REGISTER} from "@src/common/tokens";
import {createMember, createMemberRegisterRequest} from "@test/domain/member/member-fixture";

describe("MemberApi WebMvc", () => {
    let app: INestApplication;

    const mockMemberRegister = {
        register: mock(),
        activate: mock(),
        deactivate: mock(),
        updateInfo: mock(),
    };

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MemberApi],
            providers: [
                {
                    provide: MEMBER_REGISTER,
                    useValue: mockMemberRegister,
                },
            ],
        }).compile();

        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({whitelist: true, forbidNonWhitelisted: true}));
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it("회원 등록에 성공한다", async () => {
        const member = createMember();
        Object.defineProperty(member, "id", {value: 1, writable: true});
        mockMemberRegister.register.mockResolvedValue(member);

        const req = createMemberRegisterRequest();

        const result = await request(app.getHttpServer())
            .post("/api/members")
            .send(req)
            .expect(HttpStatus.CREATED);

        expect(result.body.memberId).toBe(1);

        expect(mockMemberRegister.register).toHaveBeenCalled();
    });

    it("유효하지 않은 요청은 400을 반환한다", async () => {
        const req = createMemberRegisterRequest("invalid email");

        await request(app.getHttpServer())
            .post("/api/members")
            .send(req)
            .expect(HttpStatus.BAD_REQUEST);
    });
});
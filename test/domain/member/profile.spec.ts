import {describe, expect, it} from "bun:test";
import {Profile} from "@src/domain/member/profile";
import {IllegalArgumentException} from "@src/common/error/exception";

describe("Profile 도메인 테스트", () => {
    it("유효한 프로필 주소로 생성할 수 있다", () => {
        new Profile("mong");
        new Profile("mong0421");
        new Profile("12345");
        new Profile("");
    });

    it("유효하지 않은 프로필 주소는 에러를 던져야 한다", () => {
        expect(() => new Profile("toolongtoolongtoolong")).toThrow(IllegalArgumentException);
        expect(() => new Profile("A")).toThrow(IllegalArgumentException);
        expect(() => new Profile("프로필")).toThrow(IllegalArgumentException);
    });
})
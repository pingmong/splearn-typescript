import {describe, expect, it} from "bun:test";

import {Email} from "@src/domain/shared/email";

describe("Email 도메인 테스트", () => {
    it("Email 생성 시 같은 주소는 같은 값으로 처리해야 한다", () => {
        const email1 = new Email("mong@naver.com");
        const email2 = new Email("mong@naver.com");

        expect(email1.equals(email2)).toBe(true);
    });
})
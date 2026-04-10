import {describe, it, expect, spyOn} from "bun:test";
import {SecurePasswordEncoder} from "@src/adapter/security/secure-password-encoder";

describe("SecurePasswordEncode Adapter", () => {
    it("비밀번호 암호화 및 검증", () => {
        const securePasswordEncoder: SecurePasswordEncoder = new SecurePasswordEncoder();

        const passwordHash = securePasswordEncoder.encode("mypassword");
        expect(securePasswordEncoder.matches("mypassword", passwordHash)).toBe(true);
        expect(securePasswordEncoder.matches("wrongPassword", passwordHash)).toBe(false);
    });
});
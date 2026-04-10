import {PasswordEncoder} from "@src/domain/member/password-encoder";

export class SecurePasswordEncoder implements PasswordEncoder {
    encode(password: string): string {
        return Bun.password.hashSync(password, { algorithm: "bcrypt", cost: 10 });
    }

    matches(password: string, passwordHash: string): boolean {
        return Bun.password.verifySync(password, passwordHash);
    }
}
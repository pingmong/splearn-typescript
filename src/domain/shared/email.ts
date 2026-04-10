import {IllegalArgumentException} from "@src/common/error/exception";
import {Column} from "typeorm";

export class Email {
    @Column({name: "email", unique: true})
    readonly address: string;

    private static readonly EMAIL_PATTERN = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$/;

    constructor(address?: string) {
        if (address !== undefined && !Email.EMAIL_PATTERN.test(address)) {
            throw new IllegalArgumentException(`Invalid email address: ${address}`);
        }
        this.address = address || '';
    }

    equals(other: Email): boolean {
        return this.address === other.address;
    }

    getAddress(): string {
        return this.address;
    }
}
import type {EmailSender} from "@src/application/member/required/email-sender";
import type {PasswordEncoder} from "@src/domain/member/password-encoder";
import {Email} from "@src/domain/shared/email";

export class emailSender implements EmailSender {
    send = (email: Email, _subject: string, _body: string) => {
        console.log(`Sending email: ${email.getAddress()}`);
    };
}

// A simple password encoder for testing purposes
export class passwordEncoder implements PasswordEncoder {
    encode = (password: string) => `encoded_${password}`;
    matches = (_password: string, _encodedPassword: string) => true;
}
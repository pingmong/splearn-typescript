import {EmailSender} from "@src/application/member/required/email-sender";
import {Email} from "@src/domain/shared/email";

export class DummyEmailSender implements EmailSender {
    send(email: Email, subject: string, body: string): void {
        console.log(`DummyEmailSender send email: Email[address=${email.getAddress()}]`);
    }
}
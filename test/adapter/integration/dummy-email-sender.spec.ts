import {describe, it, expect, spyOn} from "bun:test";
import {DummyEmailSender} from "@src/adapter/integration/dummy-email.sender";
import {Email} from "@src/domain/shared/email";

describe("DummyEmailSender", () => {
    it("이메일 전송 시 콘솔에 출력한다", () => {
        const consoleSpy = spyOn(console, "log");
        const dummyEmailSender = new DummyEmailSender();

        dummyEmailSender.send(new Email("mong@naver.com"), "subject", "body");

        expect(consoleSpy).toHaveBeenCalledWith(
            "DummyEmailSender send email: Email[address=mong@naver.com]"
        );

        consoleSpy.mockRestore();
    });
});

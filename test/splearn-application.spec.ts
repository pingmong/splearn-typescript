import {describe, it, expect, mock, spyOn} from "bun:test";
import {NestFactory} from "@nestjs/core";

import {AppModule} from "@src/app.module";

describe("SplearnApplication", () => {
    it("애플리케이션이 실행된다", async () => {
        const mockApp = {
            useGlobalPipes: mock(() => {
            }),
            listen: mock(async () => {
            }),
        };
        const createSpy = spyOn(NestFactory, "create").mockResolvedValue(mockApp as never);

        const {bootstrap} = await import("@src/main");
        await bootstrap();

        expect(createSpy).toHaveBeenCalledWith(AppModule);

        createSpy.mockRestore();
    });
});
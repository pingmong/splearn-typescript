import {IllegalArgumentException, IllegalStateException} from "@src/common/error/exception";

export class Assert {
    static state(condition: boolean, message: string): asserts condition {
        if (!condition) {
            throw new IllegalStateException(message);
        }
    }

    static isTrue(condition: boolean, message: string): asserts condition {
        if (!condition) {
            throw new IllegalArgumentException(message);
        }
    }
}
import {ArgumentsHost, Catch, ExceptionFilter, HttpStatus} from "@nestjs/common";
import {HttpAdapterHost} from "@nestjs/core";
import {DuplicateEmailException, DuplicateProfileException} from "@src/common/error/exception";

@Catch()
export class ApiControllerAdvice implements ExceptionFilter {
    constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

    catch(exception: Error, host: ArgumentsHost) {
        const {httpAdapter} = this.httpAdapterHost;
        const ctx = host.switchToHttp();

        const status = (exception instanceof DuplicateEmailException || exception instanceof DuplicateProfileException)
            ? HttpStatus.CONFLICT
            : HttpStatus.INTERNAL_SERVER_ERROR;

        httpAdapter.reply(ctx.getResponse(), this.getProblemDetail(status, exception), status);
    }

    private getProblemDetail(status: HttpStatus, exception: Error) {
        return {
            status,
            detail: exception.message,
            timestamp: new Date().toISOString(),
            exception: exception.constructor.name,
        };
    }
}
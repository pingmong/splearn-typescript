import {Module} from '@nestjs/common';
import {ConfigModule} from "@nestjs/config";
import {TypeOrmModule} from "@nestjs/typeorm";
import {DataSource} from "typeorm";

import {MEMBER_REPOSITORY, EMAIL_SENDER, PASSWORD_ENCODER, MEMBER_FINDER, MEMBER_REGISTER} from "@src/common/tokens";
import {Member} from "@src/domain/member/member";
import {MemberDetail} from "@src/domain/member/member-detail";
import {MemberModifyService} from "@src/application/member/member-modify.service";
import {MemberRepositoryLive} from "@src/adapter/persistence/member-repository-live";
import {MemberQueryService} from "@src/application/member/member-query.service";
import {MemberApi} from "@src/adapter/webapi/member-api";
import {APP_FILTER} from "@nestjs/core";
import {ApiControllerAdvice} from "@src/adapter/webapi/api-controller-advice";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forFeature([Member, MemberDetail]),
        TypeOrmModule.forRoot({
            type: 'postgres',
            url: process.env.DATABASE_URL,
            synchronize: true,
            dropSchema: true,
            entities: [Member, MemberDetail],
        }),
    ],
    controllers: [MemberApi],
    providers: [
        MemberModifyService,

        {
            provide: MEMBER_REPOSITORY,
            useFactory: (dataSource: DataSource) => {
                const repo = dataSource.getRepository(Member);
                return new MemberRepositoryLive(repo);
            },
            inject: [DataSource],
        },
        {
            provide: EMAIL_SENDER,
            useValue: {
                send: () => {
                }
            },
        },
        {
            provide: PASSWORD_ENCODER,
            useValue: {
                encode: (password: string) => password.toUpperCase(),
                matches: (password: string, hash: string) => password.toUpperCase() === hash
            },
        },
        {
            provide: MEMBER_FINDER,
            useClass: MemberQueryService,
        },
        {
            provide: MEMBER_REGISTER,
            useExisting: MemberModifyService,
        },
        {
            provide: APP_FILTER,
            useClass: ApiControllerAdvice
        }
    ],
})
export class AppModule {
}

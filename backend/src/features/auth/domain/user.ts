export interface UserProps {
    readonly id: string;
    readonly email: string;
    readonly passwordHash: string;
    readonly createdAt: Date;
}

export class User {
    private constructor(
        readonly id: string,
        readonly email: string,
        readonly passwordHash: string,
        readonly createdAt: Date,
    ) {}

    static create(props: UserProps): User {
        return new User(
            props.id,
            props.email,
            props.passwordHash,
            props.createdAt,
        );
    }
}

import * as bcrypt from 'bcrypt'

abstract class Encrypter {
    abstract encrypt(password: string): string
    abstract compare(password: string, hash: string): boolean

    public static getName(): string {
        return this.name.toLowerCase()
    }
}

class Noop extends Encrypter {
    encrypt(password: string): string{
        return password
    }
    
    compare(password: string, hash: string): boolean {
        return password===hash
    }
}

class Bcrypt extends Encrypter{
    encrypt(password: string): string{
        return bcrypt.hashSync(password, 10)
    }

    compare(password: string, hash: string): boolean {
        return bcrypt.compareSync(password, hash)
    }
}

interface PasswordStatus {
    isPassword: boolean,
    isEncryptionChanged: boolean,
}

export class EncryptionService {
    private currentEncrypter

    private encrypters: Map<string, Encrypter>

    constructor() {
        this.currentEncrypter = Bcrypt

        this.encrypters = new Map(
            [
                Noop,
                Bcrypt,
            ].map((encrypter) =>[encrypter.getName(), new encrypter()])
        )

        if (!this.encrypters.has(this.currentEncrypter.getName()))
            throw new Error('Current encrypter must appear in encrypters.')
    }

    encrypt(password: string): string {
        const encrypter = this.currentEncrypter.getName()
        const hash = new this.currentEncrypter().encrypt(password)
        return `{${encrypter}}${hash}`
    }
    compare(password: string, hash: string): PasswordStatus {
        const separator = hash.indexOf('}')
        if (hash.at(0)!=='{' || separator===-1) throw new Error('Hash syntax error')

        const encryption = hash.substring(1, separator)
        hash = hash.substring(separator + 1)

        console.log(`${encryption}: ${hash}`)

        if (!this.encrypters.get(encryption))
            throw new Error('Bad encrypter name')

        const encrypter = this.encrypters.get(encryption)

        return {
            isPassword: encrypter!.compare(password, hash),
            isEncryptionChanged: encryption != this.currentEncrypter.getName()
        }
    }
}
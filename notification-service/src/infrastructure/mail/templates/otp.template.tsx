import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Link,
    Preview,
    Section,
    Tailwind,
    Text,
} from '@react-email/components';
import * as React from 'react';

interface OtpTemplateProps {
    domain: string;
    token: string;
}

export function OtpTemplate({ domain, token }: OtpTemplateProps) {
    return (
        <Html>
            <Head />
            <Preview>Ваш код подтверждения: {token}</Preview>
            <Tailwind>
                <Body className="bg-[#ffffff] text-[#09090b] font-sans">
                    <Container className="mx-auto p-10 max-w-145 border border-solid border-[#333333] rounded-[8px] mt-10">
                        <Section className="text-center">
                            <Heading className="text-2xl font-bold uppercase tracking-tighter m-0">
                                Подтверждение входа
                            </Heading>
                            <Text className="text-base text-[#71717a] mt-2.5">
                                Используйте этот код для завершения авторизации на {domain}.
                            </Text>
                        </Section>

                        <Section className="bg-[#333333] rounded-lg p-8 text-center my-8">
                            <Text className="text-[#c8ff00] text-5xl font-mono font-bold tracking-[10px] m-0">
                                {token}
                            </Text>
                        </Section>

                        <Section className="text-center">
                            <Text className="text-sm text-[#71717a] leading-6">
                                Если вы не запрашивали этот код, просто проигнорируйте это письмо.
                                Безопасность вашего аккаунта — наш приоритет.
                            </Text>
                        </Section>

                        <Section className="border-t border-solid border-[#333333] mt-8 pt-8 text-center">
                            <Text className="text-xs text-[#71717a] uppercase tracking-wider m-0">
                                &copy; {new Date().getFullYear()} {domain}
                            </Text>
                            <Link
                                href={`https://${domain}`}
                                className="text-[#c8ff00] text-xs underline mt-2 block"
                            >
                                Перейти на сайт
                            </Link>
                        </Section>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}
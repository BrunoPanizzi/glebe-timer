# Gleba Timer

O gleba timer é um playground para a criatividade dos desenvolvedores. O objetivo é explorar novas tecnologias e se divertir escrevendo código.


## Funcionalidades
- Timer


## Tecnologias
- Typescript
- [Bun](https://bun.sh)
- [SpacetimeDB](https://spacetimedb.com/)


## Quickstart
Para executar o projeto, é necessário ter o Bun e o SpacetimeDB instalados localmente. É possível executar o banco com Docker, mas eu não tive tempo de configurar (PRs são bem vindos!).

Para iniciar o backend, garanta que um terminal está executando o banco (`spacetime start`)
```sh
cd spacetimedb
bun i
bun run build
spacetime publish
```

Se tudo funcionar bem, podemos gerar os tipos para o front. No mesmo terminal:
```sh
cd .. # vamos para a raiz do projeto
bun spacetime:generate
```

Com os tipos, podemos iniciar o front:
```sh
# garanta que as variáveis de ambiente estejam configuradas
cp .env.example .env
bun dev
```

O servidor local inicia em [localhost:3333](http://localhost:3333)


## Contribuindo
Faça uma PR!

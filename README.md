# Sistema de Gestão Hoteleira (Spring Boot + Angular)

Arquitetura desacoplada com **Backend em Java 17 + Spring Boot 3.3** (com H2 em memória e perfil pronto para PostgreSQL) e **Frontend em Angular 18 + Tailwind CSS**.

## Estrutura do Projeto

```
sistema-gestao-hoteleira-angular/
├── backend/                  # API REST Java + Spring Boot + Spring Data JPA
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/hotel/gestao/...
│       └── resources/
│           ├── application.properties
│           ├── application-h2.properties         # Perfil padrão (H2 em memória)
│           └── application-postgres.properties   # Perfil PostgreSQL
├── frontend/                 # SPA Angular 18 (Standalone Components + Tailwind CSS)
│   ├── angular.json
│   ├── package.json
│   └── src/app/
│       ├── models/           # Interfaces TypeScript espelhando os DTOs
│       ├── services/         # HotelApiService (HttpClient) & NotificationService
│       └── pages/            # Hóspedes, Quartos, Reservas e Faturas
└── docker-compose.yml        # Container PostgreSQL 16 opcional
```

## Como Executar

### 1. Backend (Java 17 + Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
* **API:** `http://localhost:8080/api`
* **Console H2:** `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:hoteldb`, User: `sa`, Password vazia)

Para migrar para **PostgreSQL**:
1. Execute `docker-compose up -d` na raiz.
2. Altere `spring.profiles.active=postgres` em `backend/src/main/resources/application.properties`.

### 2. Frontend (Angular 18)
Em outro terminal:
```bash
cd frontend
npm install
npm start
```
* **Aplicação Web:** `http://localhost:4200`

# CB_FE_Amner-Lamo (Frontend - Angular App)

Este repositorio contiene la aplicación cliente frontend desarrollada en **Angular** para la gestión e interacción con el backend bancario. La aplicación permite consultar cuentas, visualizar estados de saldo en una tarjeta virtual y registrar movimientos de depósito o retiro de fondos en tiempo real.

---

## 🚀 Características del Proyecto

* **Visualización de Tarjeta de Débito Virtual**: Renderiza una tarjeta de crédito premium con el número de cuenta y saldo sincronizados automáticamente tras cada operación.
* **Consulta Reactiva**: Búsqueda instantánea de cuentas por su ID único.
* **Acceso Rápido**: Botones precargados para interactuar con las cuentas iniciales generadas por la base de datos en memoria del backend (Cuenta ID 1 y Cuenta ID 2).
* **Formulario de Operaciones**: Panel interactivo que permite registrar depósitos y retiros, validando los campos antes de enviarlos.
* **Registro de Actividad (Historial de Sesión)**: Historial visual dinámico que registra y categoriza en verde (depósitos) y rojo (retiros) los movimientos ejecutados durante la sesión.
* **Estética Premium**: Interfaz moderna de estilo "Glassmorphism" con gradientes dinámicos, sombras, efectos de desenfoque translúcido, y animaciones sutiles.

---

## 🛠️ Stack Tecnológico

* **Core**: [Angular 22](https://angular.dev/) (Standalone Components, Signals Reactivas).
* **Lenguaje**: TypeScript para un tipado robusto.
* **Estilos**: Vanilla CSS con variables de diseño personalizadas (HSL tokens) y animaciones de fotogramas clave (`@keyframes`).
* **Tipografía**: Google Fonts (`Outfit` e `Inter`).

---

## 🗺️ Arquitectura Física del Sistema

El siguiente diagrama detalla la arquitectura de componentes y la comunicación física del flujo de datos entre el Frontend, la API REST y la Base de Datos H2.

```mermaid
graph TD
    subgraph Cliente_Navegador [Cliente / Navegador]
        subgraph Angular_App [Aplicación Angular - Puerto 4200]
            UI[Componentes HTML/CSS]
            Signals[Controlador de Estado - Angular Signals]
            Service[BankService - HttpClient]
        end
    end

    subgraph Servidor_Backend [Servidor de Aplicaciones - Puerto 8080]
        subgraph Spring_Boot_API [Spring Boot REST API]
            Controller[Account/Transaction Controller]
            AppService[Application Services]
            Repository[JPA Repositories]
        end
        subgraph Database [Persistencia]
            H2[(H2 Database - En Memoria)]
        end
    end

    %% Flujos de Comunicación
    UI <--> |Enlace Bidireccional| Signals
    Signals <--> |Sincronización| Service
    Service <--> |Peticiones HTTP / JSON con CORS| Controller
    Controller <--> |Llamadas de Servicio| AppService
    AppService <--> |Consultas JPA / Hibernate| Repository
    Repository <--> |Lectura/Escritura JDBC| H2
```

---

## 🗃️ Modelo de Datos

Aunque la persistencia se administra en el Backend, la aplicación frontend consume las siguientes entidades representadas en interfaces TypeScript:

```mermaid
classDiagram
    class AccountResponse {
        +Long id
        +String accountNumber
        +double balance
    }
    class TransactionRequest {
        +String transactionType
        +double amount
        +Long accountId
    }
    class TransactionResponse {
        +Long id
        +String transactionType
        +double amount
        +LocalDate createdAt
        +Long accountId
    }

    TransactionRequest --> AccountResponse : afecta a
    TransactionResponse "*" --> "1" AccountResponse : asociada a
```

---

## ⚙️ Pasos para Ejecutar la Aplicación

### Requisitos Previos
* **Node.js** (Versión 18.x o superior)
* **npm** (Gestor de paquetes integrado en Node.js)

### Instrucciones de Arranque
1. **Instalar dependencias**:
   Abre una terminal en la raíz del directorio `test-app` y ejecuta:
   ```bash
   npm install
   ```
2. **Ejecutar el servidor de desarrollo**:
   Lanza el servidor local mediante el comando:
   ```bash
   npm start
   ```
   *Nota: Por defecto, el servidor se iniciará en `http://localhost:4200/`.*
3. **Acceder a la aplicación**:
   Abre tu navegador de preferencia e ingresa a [http://localhost:4200](http://localhost:4200).

---

## 🧠 Decisiones Técnicas Relevantes

* **Angular Signals**: Se optó por usar Angular Signals (`signal`, `effect`, `update`) para gestionar el estado local y la reactividad. Esto evita la necesidad de suscripciones RxJS complejas o librerías de estado externas, logrando una interfaz que responde instantáneamente ante las actualizaciones de saldo y la inserción de transacciones.
* **Presupuesto de Estilos Ampliado**: Se modificó `angular.json` aumentando el límite de presupuesto de estilos a `30kB` (warning) y `50kB` (error) bajo la regla `anyComponentStyle` para permitir la incorporación de una hoja de estilos CSS robusta sin provocar errores de compilación de Angular CLI.
* **Separación de Servicios e Interfaces**: Las peticiones de red se encapsularon en [bank.service.ts](file:///c:/Users/USUARIO/Downloads/test-app/src/app/services/bank.service.ts), exponiendo contratos claros y reutilizables para el controlador de componentes.
* **Habilitación de CORS Directa**: Para evitar configuraciones complejas de proxy inverso en desarrollo, se habilitó el intercambio de recursos de origen cruzado (CORS) en los controladores de Spring Boot mediante `@CrossOrigin(origins = "*")`.

---

## 📌 Suposiciones Realizadas

1. **Ubicación del Servidor**: Se asume que el servidor del backend de Spring Boot se está ejecutando localmente en el puerto `8080` (URL base: `http://localhost:8080/api`).
2. **Cuentas Precargadas**: Se asume que el DataLoader del backend inicializa correctamente las cuentas con IDs `1` y `2`, por lo que los accesos rápidos del cliente harán referencia a dichos IDs.
3. **Manejo de Errores del Servidor**: Se asume que cualquier intento de retiro que exceda el saldo disponible de una cuenta será capturado y rechazado por el backend (retornando una excepción), y la interfaz mostrará adecuadamente la retroalimentación de error.

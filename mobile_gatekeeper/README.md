# SantryPay Merchant App 🏪

Mobile application for Canteen and Shop owners to accept cashless payments from students.

## Features
- **POS (Point of Sale)**: Input amount and tap student card to charge.
- **NFC Support**: Reads standard NFC tags.
- **Dashboard**: View daily revenue and transaction validation.
- **History**: List of recent transactions.

## Tech Stack
- **Framework**: Flutter
- **State Management**: Provider / SetState
- **Networking**: Dio
- **NFC**: `nfc_manager`

## Setup

1. **Prerequisite**: Java 17+ (JDK 20 recommended for latest Gradle).
   *Note: `gradle.properties` is configured to point to `org.gradle.java.home` if set.*

2. **Run**:
   ```bash
   flutter pub get
   flutter run
   ```

## Login Credentials (Default)
- **School Code**: `SCH001`
- **Username**: `kantin_siti`
- **Password**: `password123`

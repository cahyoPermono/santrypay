# SantryPay End-to-End Flow 🔄

This document describes the complete lifecycle of a transaction within the SantryPay ecosystem, from setup to purchase.

## 1. System Setup (Admin)
**Actor**: School Administrator
**Platform**: Web Admin (`/web-admin`)

1.  **Create School**: Admin registers a school (if not exists).
2.  **Register Student**: Admin inputs student details (Name, NIS, Phone).
    *   *System automatically creates a Wallet for the student.*
3.  **Pair Card**: 
    *   Admin goes to "Pairing Mode".
    *   Admin places a blank NFC card on the reader.
    *   Selects the Student from the dropdown.
    *   **Action**: Links `Card UID` <-> `Student Wallet`.

## 2. Top-Up Balance (Parent -> Admin)
**Actors**: Parent, School Admin
**Platforms**: Mobile Parent (`/mobile_parent`), Web Admin (`/web-admin`)

1.  **Request Top-up**:
    *   Parent logs in to **Mobile Parent** app.
    *   Clicks "Top Up", enters amount (e.g., Rp 50.000).
    *   **Result**: A `PENDING` transaction is created. App shows "Waiting for Payment".
2.  **Payment (Simulation)**:
    *   Parent transfers money to School Bank Account (Offline step).
3.  **Approval**:
    *   School Admin checks bank mutation.
    *   Admin opens **Web Admin** -> **Transactions**.
    *   Finds the pending request and clicks **Approve**.
    *   **Result**: Transaction becomes `SUCCESS`. Student wallet balance increases.

## 3. Purchasing Items (Student -> Merchant)
**Actors**: Student, Merchant
**Platform**: Mobile Merchant (`/mobile_merchant`)

1.  **Order**: Student picks items at the canteen (e.g., Nasi Goreng).
2.  **Input Amount**:
    *   Merchant logs in to **Mobile Merchant** app.
    *   Enters the total price (e.g., Rp 15.000).
    *   Merchant taps "Pay".
3.  **Tap Card**:
    *   Student taps their NFC Card on the Merchant's phone.
4.  **Process**:
    *   App reads Card UID.
    *   Sends request to Backend: `purchase(merchantId, cardUid, amount)`.
    *   **Result**:
        *   Backend checks balance.
        *   Deducts Rp 15.000 from Student.
        *   Returns "Success" to Merchant App.
5.  **Receipt**: Merchant app shows Success screen.

## 4. Monitoring (Parent & Merchant)
**Platforms**: Mobile Parent, Mobile Merchant

*   **Parent**: Open app, pull-to-refresh. Balance is now reduced (Rp 35.000). Transaction history shows "Purchase at Kantin Siti".
*   **Merchant**: Open Dashboard. "Today's Revenue" increases by Rp 15.000. History shows the latest transaction.

## 5. Visitation Scheduling (Sambangan)
**Actors**: Parent, School Admin
**Platforms**: Mobile Parent (`/mobile_parent`), Web Admin (`/web-admin`)

1.  **Request Visit**:
    *   Parent logs in to **Mobile Parent** app.
    *   Navigates to "Sambangan" -> "Buat Janji".
    *   Selects date and adds notes.
    *   **Result**: Request status is `PENDING`.
2.  **Approval**:
    *   School Admin logs in to **Web Admin**.
    *   Navigates to "Visits" page.
    *   Sees the request and clicks **Approve**.
    *   **Result**: Request status updates to `APPROVED`. Parent receives update in app.

## 6. Merchant Withdrawal (Tarik Dana)
**Actors**: Merchant, School Admin
**Platforms**: Mobile Merchant (`/mobile_merchant`), Web Admin (`/web-admin`)

1.  **Request Withdrawal**:
    *   Merchant logs in to **Mobile Merchant** dashboard.
    *   Clicks **"Tarik"** button.
    *   Enters amount (e.g., Rp 100.000) and Bank Details.
    *   **Result**: Request status is `PENDING`. Balance remains unchanged until approved.
2.  **Approval**:
    *   School Admin logs in to **Web Admin**.
    *   Navigates to "Withdrawals" page.
    *   Sees the request and clicks **Approve**.
    *   **Result**: Request status updates to `APPROVED`.
3.  **Completion**:
    *   Merchant checks app -> "History". Status becomes `APPROVED`.
    *   Available balance is reduced by the withdrawn amount.

## 7. Bill Payment (SPP, Gedung, etc.)
**Actors**: School Admin, Parent
**Platforms**: Web Admin, Mobile Parent

1.  **Create Bill**:
    *   Admin logs in to **Web Admin** -> "Bills".
    *   Clicks "Create Bill".
    *   Selects Student, enters Title (e.g., "SPP Maret"), Amount, Due Date.
    *   **Result**: Bill status is `UNPAID`.
2.  **Notification & View**:
    *   Parent logs in to **Mobile Parent** -> "Tagihan".
    *   Sees the new bill in "Belum Bayar" tab.
3.  **Payment**:
    *   Parent ensures Wallet balance is sufficient (Top up if needed).
    *   Clicks "Bayar".
    *   **Result**:
        *   Bill moves to "Lunas" tab.
        *   Wallet balance decreases.
        *   Admin sees bill as `PAID`.

## 8. Notifications
**Actors**: Parent
**Platforms**: Mobile Parent

1.  **Trigger**: Any transaction (Purchase, Topup, Bill Payment).
2.  **View**:
    *   Parent sees a **Red Badge** on the Bell icon in Home Screen.
    *   Clicks icon to open **Notifications Screen**.
    *   Sees list of messages. clicking/viewing marks them as read (badge clears).

## 9. Financial Reports
**Actors**: School Admin
**Platforms**: Web Admin

1.  **View Summary**:
    *   Navigate to **"Reports"**.
    *   View Cards: Total Topup, Total Purchase, Total Bill Payment.
2.  **Export**:
    *   Click **"Export CSV"**.
    *   Download raw transaction data for external analysis.

## 10. Digital Attendance (Absensi)
**Actors**: Student, Gatekeeper (Satpam), Parent
**Platforms**: Mobile Gatekeeper (`/mobile_gatekeeper`), Mobile Parent, Web Admin

1.  **Scan Card**:
    *   Student taps NFC card on **Gatekeeper App**.
    *   **Result**:
        *   **Check In**: If first scan of the day.
        *   **Check Out**: If second scan.
        *   Gatekeeper screen shows Status (Green/Orange) and Student Name.
2.  **Notification**:
    *   Parent receives instant notification: *"Ananda [Nama] telah check-in/out pada [Jam]"*.
3.  **Reporting**:
    *   School Admin logs in to **Web Admin** -> "Attendance".
    *   Views real-time list of students who are present vs went home.

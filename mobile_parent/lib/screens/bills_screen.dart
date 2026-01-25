import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';

class BillsScreen extends StatefulWidget {
  const BillsScreen({super.key});

  @override
  State<BillsScreen> createState() => _BillsScreenState();
}

class _BillsScreenState extends State<BillsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final ApiService _api = ApiService();
  bool _isLoading = true;
  List<dynamic> _unpaidBills = [];
  List<dynamic> _paidBills = [];

  final _currencyFormatter = NumberFormat.currency(
    locale: 'id_ID',
    symbol: 'Rp ',
    decimalDigits: 0,
  );

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _fetchBills();
  }

  Future<void> _fetchBills() async {
    if (!mounted) return;
    setState(() => _isLoading = true);
    try {
      final res = await _api.getMyBills();
      final List<dynamic> allBills = res.data;

      setState(() {
        _unpaidBills = allBills.where((b) => b['status'] == 'UNPAID').toList();
        _paidBills = allBills.where((b) => b['status'] == 'PAID').toList();
        _isLoading = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        Get.snackbar('Error', 'Failed to fetch bills: $e');
      }
    }
  }

  Future<void> _payBill(dynamic bill) async {
    Get.defaultDialog(
      title: 'Konfirmasi Pembayaran',
      middleText:
          'Bayar ${bill['title']} sebesar ${_currencyFormatter.format(num.parse(bill['amount']))}?',
      textConfirm: 'Bayar',
      textCancel: 'Batal',
      confirmTextColor: Colors.white,
      onConfirm: () async {
        Get.back(); // Close dialog
        // Show loading
        Get.dialog(
          const Center(child: CircularProgressIndicator()),
          barrierDismissible: false,
        );

        try {
          await _api.payBill(bill['id']);
          Get.back(); // Close loading

          Get.snackbar(
            'Sukses',
            'Pembayaran berhasil',
            backgroundColor: Colors.green,
            colorText: Colors.white,
          );
          _fetchBills(); // Refresh list
        } catch (e) {
          Get.back(); // Close loading
          Get.snackbar(
            'Gagal',
            'Pembayaran gagal. Pastikan saldo cukup.',
            backgroundColor: Colors.red,
            colorText: Colors.white,
          );
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Tagihan'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.blue,
          unselectedLabelColor: Colors.grey,
          tabs: const [Tab(text: 'Belum Bayar'), Tab(text: 'Lunas')],
        ),
      ),
      body:
          _isLoading
              ? const Center(child: CircularProgressIndicator())
              : TabBarView(
                controller: _tabController,
                children: [
                  _buildBillList(_unpaidBills, isPaid: false),
                  _buildBillList(_paidBills, isPaid: true),
                ],
              ),
    );
  }

  Widget _buildBillList(List<dynamic> bills, {required bool isPaid}) {
    if (bills.isEmpty) {
      return Center(
        child: Text(
          isPaid ? 'Belum ada tagihan lunas' : 'Tidak ada tagihan aktif',
          style: const TextStyle(color: Colors.grey),
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: bills.length,
      itemBuilder: (context, index) {
        final bill = bills[index];
        final amount = _currencyFormatter.format(num.parse(bill['amount']));
        final dueDate = DateFormat(
          'dd MMM yyyy',
        ).format(DateTime.parse(bill['dueDate']));

        return Card(
          elevation: 2,
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        bill['title'],
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                    ),
                    if (isPaid)
                      const Icon(Icons.check_circle, color: Colors.green),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'Jatuh Tempo: $dueDate',
                  style: TextStyle(color: Colors.grey[600], fontSize: 12),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      amount,
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 18,
                        color: isPaid ? Colors.black : Colors.red,
                      ),
                    ),
                    if (!isPaid)
                      ElevatedButton(
                        onPressed: () => _payBill(bill),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.blue,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        child: const Text('Bayar'),
                      ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:nfc_manager/nfc_manager.dart';
import '../providers/auth_provider.dart';
import 'package:intl/intl.dart';
import 'package:dio/dio.dart';

class POSScreen extends StatefulWidget {
  const POSScreen({super.key});

  @override
  State<POSScreen> createState() => _POSScreenState();
}

class _POSScreenState extends State<POSScreen> {
  String _amount = '';
  final _currencyFormatter = NumberFormat.currency(
    locale: 'id_ID',
    symbol: 'Rp ',
    decimalDigits: 0,
  );

  void _onDigitPress(String digit) {
    setState(() {
      if (_amount.length < 9) {
        _amount += digit;
      }
    });
  }

  void _onClear() {
    setState(() {
      _amount = '';
    });
  }

  void _onBackspace() {
    setState(() {
      if (_amount.isNotEmpty) {
        _amount = _amount.substring(0, _amount.length - 1);
      }
    });
  }

  Future<void> _processTransaction(String cardUid) async {
    if (_amount.isEmpty) return;
    final intAmount = int.parse(_amount);

    // Tap for pairing (side-effect)
    await Provider.of<AuthProvider>(
      context,
      listen: false,
    ).api.tapCard(cardUid);

    if (!mounted) return;

    try {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (_) => const Center(child: CircularProgressIndicator()),
      );

      final response = await Provider.of<AuthProvider>(
        context,
        listen: false,
      ).api.purchase(cardUid, intAmount);

      if (!mounted) return;
      Navigator.pop(context); // Close loading

      final data = response.data;
      if (!mounted) return;
      _showResultDialog(
        success: true,
        title: 'Success!',
        message:
            'Student: ${data['student_name']}\nRemaining: ${data['remaining_balance']}',
      );
      _onClear();
    } catch (e) {
      if (!mounted) return;
      Navigator.pop(context); // Close loading

      String errorMessage = e.toString();
      if (e is DioException && e.response?.data != null) {
        // NestJS defaults: { statusCode: 400, message: "...", error: "Bad Request" }
        if (e.response!.data is Map && e.response!.data['message'] != null) {
          final msg = e.response!.data['message'];
          errorMessage = msg is List ? msg.join(', ') : msg.toString();
        }
      }

      _showResultDialog(
        success: false,
        title: 'Transaction Failed',
        message: errorMessage,
      );
    }
  }

  void _showResultDialog({
    required bool success,
    required String title,
    required String message,
  }) {
    showDialog(
      context: context,
      builder:
          (_) => AlertDialog(
            title: Text(
              title,
              style: TextStyle(color: success ? Colors.green : Colors.red),
            ),
            content: Text(message),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('OK'),
              ),
            ],
          ),
    );
  }

  // NFC Logic
  void _startNFCReading() async {
    bool isAvailable = false;
    try {
      isAvailable = await NfcManager.instance.isAvailable();
    } catch (e) {
      // Ignore platform exceptions on emulators
    }

    if (isAvailable) {
      // ... existing NFC logic ...
      NfcManager.instance.startSession(
        pollingOptions: {NfcPollingOption.iso14443, NfcPollingOption.iso15693},
        onDiscovered: (NfcTag tag) async {
          List<int> idList = [0, 0, 0, 0];
          try {
            // ignore: invalid_use_of_protected_member
            final Map<String, dynamic> data = Map<String, dynamic>.from(
              tag.data as Map,
            );

            if (data.containsKey('nfca')) {
              // ignore: undefined_operator
              idList = (data['nfca']['identifier'] as List).cast<int>();
            } else if (data.containsKey('mifare')) {
              idList = (data['mifare']['identifier'] as List).cast<int>();
            } else if (data.containsKey('isodep')) {
              idList = (data['isodep']['identifier'] as List).cast<int>();
            }
          } catch (e) {
            // ignore: avoid_print
            print('Error reading tag: $e');
          }

          String uid =
              idList
                  .map((e) => e.toRadixString(16).padLeft(2, '0'))
                  .join('')
                  .toUpperCase();

          NfcManager.instance.stopSession();
          _processTransaction(uid);
        },
      );
    }

    if (!mounted) return;

    // Fallback for Simulator/Testing: Manual Input Dialog
    if (!isAvailable || true) {
      // Always show fallback for now to aid testing if NFC fails silently
      showDialog(
        context: context,
        builder: (context) {
          final uidController = TextEditingController(text: 'CARD-123-NEW');
          return AlertDialog(
            title: const Text('Simulate NFC Tap'),
            content: TextField(
              controller: uidController,
              decoration: const InputDecoration(labelText: 'Card UID'),
            ),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(context);
                  _processTransaction(uidController.text);
                },
                child: const Text('TAP'),
              ),
            ],
          );
        },
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SantriPay POS'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed:
                () =>
                    Provider.of<AuthProvider>(context, listen: false).logout(),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            flex: 2,
            child: Container(
              alignment: Alignment.center,
              padding: const EdgeInsets.all(24),
              child: Text(
                _amount.isEmpty
                    ? 'Rp 0'
                    : _currencyFormatter.format(int.parse(_amount)),
                style: const TextStyle(
                  fontSize: 48,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
          Expanded(
            flex: 3,
            child: Column(
              children: [
                _buildRow(['1', '2', '3']),
                _buildRow(['4', '5', '6']),
                _buildRow(['7', '8', '9']),
                _buildRow(['C', '0', '⌫']),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: SizedBox(
              width: double.infinity,
              height: 64,
              child: ElevatedButton.icon(
                onPressed: _amount.isEmpty ? null : _startNFCReading,
                icon: const Icon(Icons.nfc),
                label: const Text('TAP CARD', style: TextStyle(fontSize: 20)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue,
                  foregroundColor: Colors.white,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRow(List<String> labels) {
    return Expanded(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children:
            labels.map((label) {
              return Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(4.0),
                  child: OutlinedButton(
                    onPressed: () {
                      if (label == 'C') {
                        _onClear();
                      } else if (label == '⌫') {
                        _onBackspace();
                      } else {
                        _onDigitPress(label);
                      }
                    },
                    child: Text(
                      label,
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
      ),
    );
  }
}

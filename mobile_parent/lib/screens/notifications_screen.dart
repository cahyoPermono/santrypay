import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final ApiService _api = ApiService();
  bool _isLoading = true;
  List<dynamic> _notifications = [];

  @override
  void initState() {
    super.initState();
    _fetchNotifications();
  }

  Future<void> _fetchNotifications() async {
    try {
      final res = await _api.getNotifications();
      setState(() {
        _notifications = res.data;
        _isLoading = false;
      });
      _markAllAsRead(res.data);
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        Get.snackbar('Error', 'Failed to fetch notifications');
      }
    }
  }

  Future<void> _markAllAsRead(List<dynamic> items) async {
    for (var item in items) {
      if (item['isRead'] == false) {
        try {
          await _api.markNotificationRead(item['id']);
        } catch (_) {}
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body:
          _isLoading
              ? const Center(child: CircularProgressIndicator())
              : _notifications.isEmpty
              ? const Center(child: Text('No notifications'))
              : ListView.separated(
                itemCount: _notifications.length,
                separatorBuilder: (ctx, i) => const Divider(),
                itemBuilder: (context, index) {
                  final item = _notifications[index];
                  final date = DateFormat(
                    'dd MMM HH:mm',
                  ).format(DateTime.parse(item['createdAt']));

                  return ListTile(
                    leading: CircleAvatar(
                      backgroundColor:
                          item['type'] == 'TRANSACTION'
                              ? Colors.blue[100]
                              : Colors.grey[200],
                      child: Icon(
                        item['type'] == 'TRANSACTION'
                            ? Icons.payment
                            : Icons.notifications,
                        color: Colors.blue,
                      ),
                    ),
                    title: Text(
                      item['title'],
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 4),
                        Text(item['message']),
                        const SizedBox(height: 4),
                        Text(
                          date,
                          style: TextStyle(
                            color: Colors.grey[500],
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                    tileColor:
                        item['isRead'] ? null : Colors.blue.withOpacity(0.05),
                  );
                },
              ),
    );
  }
}

import 'package:dio/dio.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();

  factory ApiService() {
    return _instance;
  }

  ApiService._internal();

  // Use 10.0.2.2 for Android Emulator, localhost for iOS Simulator
  static const String baseUrl = 'http://10.0.2.2:3000';

  final Dio _dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 5),
      receiveTimeout: const Duration(seconds: 3),
    ),
  );

  void setToken(String token) {
    _dio.options.headers['Authorization'] = 'Bearer $token';
  }

  Future<Response> loginParent(String nis, String phone) async {
    try {
      return await _dio.post(
        '/auth/login/parent',
        data: {'nis': nis, 'phone': phone},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> initiateTopup(String studentId, int amount) async {
    try {
      return await _dio.post(
        '/transactions/topup/initiate',
        data: {'student_id': studentId, 'amount': amount},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getStudentHistory() async {
    try {
      return await _dio.get('/transactions/student/history');
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getProfile() async {
    try {
      return await _dio.get('/auth/profile');
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getMyVisits() async {
    try {
      return await _dio.get('/visits/my-visits');
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> createVisit(String date, String notes) async {
    try {
      return await _dio.post(
        '/visits',
        data: {'visitDate': date, 'notes': notes},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getMyBills() async {
    try {
      return await _dio.get('/bills/my-bills');
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> payBill(String id) async {
    try {
      return await _dio.post('/bills/$id/pay');
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getNotifications() async {
    return await _dio.get('/notifications');
  }

  Future<Response> getUnreadCount() async {
    return await _dio.get('/notifications/unread-count');
  }

  Future<Response> markNotificationRead(String id) async {
    return await _dio.patch('/notifications/$id/read');
  }

  Future<Response> updateStudent(
    String studentId,
    Map<String, dynamic> data,
  ) async {
    try {
      return await _dio.patch('/students/$studentId', data: data);
    } catch (e) {
      rethrow;
    }
  }
}

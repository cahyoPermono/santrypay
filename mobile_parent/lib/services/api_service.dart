import 'package:dio/dio.dart';

class ApiService {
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
}

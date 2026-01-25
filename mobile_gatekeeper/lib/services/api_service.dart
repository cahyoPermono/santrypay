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

  Future<Response> login(String username, String pin) async {
    try {
      return await _dio.post(
        '/auth/login',
        data: {'username': username, 'pin': pin},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> purchase(String cardUid, int amount) async {
    try {
      return await _dio.post(
        '/transactions/purchase',
        data: {'card_uid': cardUid, 'amount': amount},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getMerchantStats() async {
    return await _dio.get('/transactions/merchant/stats');
  }

  Future<Response> getMerchantHistory() async {
    return await _dio.get('/transactions/merchant/history');
  }

  Future<Response> tapCard(String uid) async {
    try {
      // This endpoint is used for "Pairing Mode" on the web admin
      // The POS app sends the tap here so it appears on the dashboard
      return await _dio.post('/cards/tap', data: {'uid': uid});
    } catch (e) {
      // Ignore errors for tap pairing, it's a side effect
      return Response(
        requestOptions: RequestOptions(path: ''),
        statusCode: 200,
      );
    }
  }

  // Withdrawal Endpoints
  Future<Response> getWithdrawalBalance() async {
    return await _dio.get('/withdrawals/balance');
  }

  Future<Response> requestWithdrawal(int amount, String bankDetails) async {
    try {
      return await _dio.post(
        '/withdrawals',
        data: {'amount': amount, 'bankDetails': bankDetails},
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getWithdrawalHistory() async {
    return await _dio.get('/withdrawals/my-history');
  }

  Future<Response> scanAttendance(String cardUid) async {
    try {
      return await _dio.post('/attendance/scan', data: {'cardUid': cardUid});
    } catch (e) {
      rethrow;
    }
  }
}

import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class AuthController extends GetxController {
  final ApiService _apiService = ApiService();
  var isLoading = false.obs;
  var isAuthenticated = false.obs;
  var studentName = ''.obs;
  var balance = 0.0.obs;
  var token = ''.obs;
  String? studentId;

  @override
  void onInit() {
    super.onInit();
    _checkLoginStatus();
  }

  Future<void> _checkLoginStatus() async {
    final prefs = await SharedPreferences.getInstance();
    final savedToken = prefs.getString('access_token');
    final savedName = prefs.getString('student_name');
    final savedId = prefs.getString('student_id');
    // Using try-catch for balance safely
    double savedBalance = 0.0;
    try {
      savedBalance = prefs.getDouble('student_balance') ?? 0.0;
    } catch (_) {}

    if (savedToken != null && savedToken.isNotEmpty) {
      token.value = savedToken;
      studentName.value = savedName ?? 'Student';
      studentId = savedId;
      balance.value = savedBalance;
      isAuthenticated.value = true;
      _apiService.setToken(savedToken);
    }
  }

  Future<bool> login(String nis, String phone) async {
    isLoading.value = true;
    try {
      final response = await _apiService.loginParent(nis, phone);
      final data = response.data;

      final newToken = data['access_token'];
      final student = data['student'];

      if (newToken != null) {
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('access_token', newToken);
        await prefs.setString('student_name', student['name']);
        await prefs.setString('student_id', student['id']);

        // Handle balance safely
        double studentBalance = 0.0;
        if (student['balance'] != null) {
          studentBalance =
              double.tryParse(student['balance'].toString()) ?? 0.0;
        }
        await prefs.setDouble('student_balance', studentBalance);

        token.value = newToken;
        studentName.value = student['name'];
        studentId = student['id'];
        balance.value = studentBalance;

        isAuthenticated.value = true;
        _apiService.setToken(newToken);
        return true;
      }
      return false;
    } catch (e) {
      Get.snackbar(
        'Login Failed',
        e.toString(),
        snackPosition: SnackPosition.BOTTOM,
      );
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
    isAuthenticated.value = false;
    token.value = '';
    studentName.value = '';
    studentId = null;
    Get.offAllNamed('/login'); // We will define routes in GetMaterialApp
  }
}

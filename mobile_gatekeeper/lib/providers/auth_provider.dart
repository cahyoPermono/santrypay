import 'package:flutter/material.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  final ApiService _apiService = ApiService();
  String? _token;
  bool _isAuthenticated = false;

  bool get isAuthenticated => _isAuthenticated;
  ApiService get api => _apiService;

  Future<bool> login(String username, String pin) async {
    try {
      final response = await _apiService.login(username, pin);
      if (response.statusCode == 201 || response.statusCode == 200) {
        _token = response.data['access_token'];
        _apiService.setToken(_token!);
        _isAuthenticated = true;
        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  void logout() {
    _token = null;
    _isAuthenticated = false;
    notifyListeners();
  }
}

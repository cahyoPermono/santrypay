import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'controllers/auth_controller.dart';
import 'screens/home_screen.dart';
import 'screens/login_screen.dart';
import 'theme.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    // Inject Controller
    final authController = Get.put(AuthController());

    return GetMaterialApp(
      title: 'SantriPay Parent',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.theme,
      home: Obx(() {
        return authController.isAuthenticated.value
            ? const HomeScreen()
            : const LoginScreen();
      }),
      initialRoute: '/',
      getPages: [
        GetPage(name: '/', page: () => const LoginScreen()),
        GetPage(name: '/home', page: () => const HomeScreen()),
      ],
    );
  }
}

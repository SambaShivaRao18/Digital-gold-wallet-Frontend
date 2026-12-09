
package com.dgw.frontend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

@Controller
public class MainController {

    @Value("${app.backend.base-url}")
    private String backendBaseUrl;

    // Make the backend URL available to all pages
    @ModelAttribute("backendBaseUrl")
    public String backendBaseUrl() {
        return backendBaseUrl;
    }

    // ========================================
    // SCREEN 1 - HOMEPAGE
    // ========================================

    @GetMapping("/")
    public String home() {
        return "index";
    }

    // ========================================
    // SCREEN 2 - MASTER TABLES
    // ========================================

    @GetMapping("/modules/{member}")
    public String masterPage(
            @PathVariable("member") String member,
            Model model) {

        model.addAttribute("member", member);

        switch (member) {

            case "shiva":

                model.addAttribute("memberName", "Shiva");
                model.addAttribute("moduleTitle", "Vendor Management");

                return "vendors";

            case "rabin":

                model.addAttribute("memberName", "Rabin");
                model.addAttribute("moduleTitle", "Payment Management");

                return "users";

            case "sahil":

                model.addAttribute("memberName", "Sahil");
                model.addAttribute("moduleTitle", "Physical Gold Transactions");

                return "users";

            case "omkar":

                model.addAttribute("memberName", "Omkar");
                model.addAttribute("moduleTitle", "Transaction History");

                return "users";

            case "himanshu":

                model.addAttribute("memberName", "Himanshu");
                model.addAttribute("moduleTitle", "Virtual Gold Holdings");

                return "users";

            default:

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Module not found"
                );
        }
    }

    // ========================================
    // SCREEN 3 - SHIVA
    // VENDOR BRANCHES
    // ========================================

    @GetMapping("/modules/shiva/vendors/{vendorId}/branches")
    public String vendorBranches(
            @PathVariable("vendorId") Integer vendorId,
            Model model) {

        model.addAttribute("vendorId", vendorId);

        return "vendor-details";
    }

    // ========================================
    // SCREEN 3 - RABIN
    // PAYMENT HISTORY
    // ========================================

    @GetMapping("/modules/rabin/users/{userId}/payments")
    public String paymentHistory(
            @PathVariable("userId") Integer userId,
            Model model) {

        model.addAttribute("userId", userId);

        return "payment-history";
    }

    // ========================================
    // SCREEN 3 - SAHIL
    // PHYSICAL GOLD TRANSACTIONS
    // ========================================

    @GetMapping("/modules/sahil/users/{userId}/physical-gold")
    public String physicalGoldTransactions(
            @PathVariable("userId") Integer userId,
            Model model) {

        model.addAttribute("userId", userId);

        return "physical-gold-transactions";
    }

    // ========================================
    // SCREEN 3 - OMKAR
    // TRANSACTION HISTORY
    // ========================================

    @GetMapping("/modules/omkar/users/{userId}/transactions")
    public String transactionHistory(
            @PathVariable("userId") Integer userId,
            Model model) {

        model.addAttribute("userId", userId);

        return "transaction-history";
    }

    // ========================================
    // SCREEN 3 - HIMANSHU
    // VIRTUAL GOLD HOLDINGS
    // ========================================

    @GetMapping("/modules/himanshu/users/{userId}/gold")
    public String virtualGoldHoldings(
            @PathVariable("userId") Integer userId,
            Model model) {

        model.addAttribute("userId", userId);

        return "gold-holdings";
    }
}

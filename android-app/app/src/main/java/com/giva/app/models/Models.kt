package com.giva.app.models

data class TrackingEvent(
    val title: String,
    val date: String,
    val time: String? = null,
    val description: String? = null,
    val details: List<String> = emptyList(),
    val status: TrackingStatus = TrackingStatus.COMPLETED
)

enum class TrackingStatus { COMPLETED, ATTEMPTED, CANCELLED }

object DemoData {
    const val orderId = "OD339068515100710100"
    const val productName = "GIVA 925 Sterling Silver Charm Finger Ring"
    const val shortProductName = "GIVA 925 Sterling Silver Charm Ring"

    val trackingEvents = listOf(
        TrackingEvent("Order Confirmed", "Thu, 5 Nov '26", "3:34am", "Your Order has been placed.", listOf("Seller has processed your order. - 4:21pm", "Your item has been picked up by delivery partner. - 4:21pm")),
        TrackingEvent("Shipped", "Thu, 5 Nov '26", "4:38pm", "Your item has been shipped.", listOf("Ekart Logistics - FMPP4444789931", "Your item has been received in the hub nearest to you.")),
        TrackingEvent("Delivery Attempted", "Fri, 6 Nov '26", "7:13pm", "Delivery agent was unable to deliver your order.", listOf("Please check again after some time for further updates."), TrackingStatus.ATTEMPTED),
        TrackingEvent("Out For Delivery", "Sat, 7 Nov '26", "10:13am", "Your item is out for delivery."),
        TrackingEvent("Delivered", "Sat, 7 Nov '26", "5:40pm", "Your item has been delivered."),
        TrackingEvent("Return Cancelled", "Mon, 9 Nov '26", "12:58pm", "Cancelled on Nov 09.", listOf("Refund Request: Cancelled", "Return window ended on November 14"), TrackingStatus.CANCELLED)
    )
}

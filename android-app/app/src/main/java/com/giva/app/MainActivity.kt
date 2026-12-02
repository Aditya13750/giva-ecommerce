package com.giva.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.giva.app.models.DemoData
import com.giva.app.models.TrackingStatus
import com.giva.app.theme.GivaTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { GivaTheme { GivaApp() } }
    }
}

@Composable
fun GivaApp() {
    val nav = rememberNavController()
    var selectedTab by remember { mutableStateOf(0) }

    Scaffold(bottomBar = {
        NavigationBar(containerColor = Color.White, tonalElevation = 8.dp) {
            val items = listOf("Home" to Icons.Default.Home, "Gifts" to Icons.Default.CardGiftcard, "Offers" to Icons.Default.LocalOffer, "Stores" to Icons.Default.LocationOn, "Profile" to Icons.Default.Person)
            items.forEachIndexed { i, item ->
                NavigationBarItem(selected = selectedTab == i, onClick = {
                    selectedTab = i
                    when (i) { 0 -> nav.navigate("home") { popUpTo("home") }; 1 -> nav.navigate("gifts"); 2 -> nav.navigate("offers"); 3 -> nav.navigate("stores"); 4 -> nav.navigate("profile") }
                }, icon = { Icon(item.second, null) }, label = { Text(item.first) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = Color(0xFFB13B68), selectedTextColor = Color(0xFFB13B68), indicatorColor = Color(0xFFF7E8EE)))
            }
        }
    }) { padding ->
        NavHost(nav, "home", Modifier.padding(padding)) {
            composable("home") { HomeScreen(nav) }
            composable("gifts") { SimpleScreen("Gifts") }
            composable("offers") { OffersScreen() }
            composable("stores") { StoreScreen() }
            composable("profile") { ProfileScreen(nav) }
            composable("orders") { OrderHistoryScreen(nav) }
            composable("order") { OrderDetailsScreen(nav) }
            composable("tracking") { TrackingScreen(nav) }
            composable("product") { ProductDetailsScreen(nav) }
        }
    }
}

@Composable
fun GivaHeader(title: String = "GIVA", onBack: (() -> Unit)? = null) {
    Row(Modifier.fillMaxWidth().height(72.dp).background(Color.White).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
        if (onBack != null) IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, null) } else IconButton(onClick = {}) { Icon(Icons.Default.Menu, null) }
        Spacer(Modifier.weight(1f)); Text(title, fontWeight = FontWeight.SemiBold, fontSize = 26.sp); Spacer(Modifier.weight(1f))
        IconButton(onClick = {}) { Icon(Icons.Default.FavoriteBorder, null) }; IconButton(onClick = {}) { Icon(Icons.Default.ShoppingCart, null) }
    }
}

@Composable
fun HomeScreen(nav: androidx.navigation.NavHostController) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).background(Color.White)) {
        GivaHeader()
        OutlinedTextField("", onValueChange = {}, Modifier.fillMaxWidth().padding(horizontal = 16.dp), placeholder = { Text("Search Rings, Pendants, Earrings") }, leadingIcon = { Icon(Icons.Default.Search, null) }, shape = RoundedCornerShape(28.dp), singleLine = true)
        Spacer(Modifier.height(18.dp))
        val categories = listOf("Pendants" to Icons.Default.GeneratingTokens, "Rings" to Icons.Default.RadioButtonChecked, "Earrings" to Icons.Default.AutoAwesome, "Bracelets" to Icons.Default.Circle, "Necklaces" to Icons.Default.WaterDrop, "Mangalsutra" to Icons.Default.Favorite, "Men" to Icons.Default.Person, "Gifts" to Icons.Default.CardGiftcard)
        LazyRow(Modifier.padding(start = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) { items(categories.size) { i -> Column(Modifier.width(82.dp), horizontalAlignment = Alignment.CenterHorizontally) { Surface(modifier = Modifier.size(78.dp), shape = RoundedCornerShape(22.dp), color = Color(0xFF8A183D), shadowElevation = 2.dp) { Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Icon(categories[i].second, null, tint = Color.White, modifier = Modifier.size(34.dp)) } }; Spacer(Modifier.height(7.dp)); Text(categories[i].first, fontSize = 12.sp, maxLines = 1) } } }
        Spacer(Modifier.height(20.dp))
        Box(Modifier.fillMaxWidth().height(190.dp).padding(horizontal = 16.dp).clip(RoundedCornerShape(18.dp)).background(Color(0xFF3D0B22)).clickable { nav.navigate("product") }) { Row(Modifier.fillMaxSize().padding(24.dp), verticalAlignment = Alignment.CenterVertically) { Column(Modifier.weight(1f)) { Text("LOVE FOR SILVER", color = Color.White, fontWeight = FontWeight.SemiBold); Text("UPTO", color = Color.White, fontSize = 18.sp); Text("50% OFF", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 38.sp) }; Image(painterResource(R.drawable.product_ring), null, Modifier.weight(0.7f).fillMaxHeight(), contentScale = ContentScale.Crop) } }
        Spacer(Modifier.height(22.dp)); SectionTitle("Best Sellers")
        LazyRow(Modifier.padding(start = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) { items(6) { ProductCard(nav, it) } }
        Spacer(Modifier.height(20.dp)); SectionTitle("GIVA Essentials")
        LazyRow(Modifier.padding(start = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) { items(6) { ProductCard(nav, it) } }
        Spacer(Modifier.height(20.dp))
    }
}

@Composable fun SectionTitle(title: String) { Text(title, Modifier.padding(horizontal = 16.dp, vertical = 8.dp), fontSize = 22.sp, fontWeight = FontWeight.Bold) }

@Composable fun ProductCard(nav: androidx.navigation.NavHostController, index: Int) {
    Column(Modifier.width(170.dp).clickable { nav.navigate("product") }) { Box(Modifier.height(190.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Color(0xFFF2F2F2))) { Image(painterResource(R.drawable.product_ring), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop); IconButton(onClick = {}, Modifier.align(Alignment.TopEnd).padding(6.dp)) { Icon(Icons.Default.FavoriteBorder, null, tint = Color.White) } }; Spacer(Modifier.height(8.dp)); Text(if (index == 0) "925 Silver Charm Ring" else "Silver Jewellery ${index + 1}", maxLines = 1, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.Medium); Row(verticalAlignment = Alignment.CenterVertically) { Text(if(index == 0) "₹1,819" else "₹2,499", fontWeight = FontWeight.Bold, fontSize = 18.sp); Spacer(Modifier.width(8.dp)); Text(if(index == 0) "₹5,499" else "₹4,999", color = Color.Gray, fontSize = 13.sp) } }
}

@Composable fun SimpleScreen(title: String) { Column(Modifier.fillMaxSize().background(Color.White), horizontalAlignment = Alignment.CenterHorizontally) { GivaHeader(title); Text(title, Modifier.padding(32.dp), fontSize = 22.sp) } }

@Composable fun OffersScreen() { Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).background(Color.White)) { GivaHeader("Offers"); Surface(Modifier.fillMaxWidth().padding(16.dp).height(170.dp), RoundedCornerShape(18.dp), color = Color(0xFF30102A)) { Column(Modifier.padding(24.dp)) { Text("Diwali Special", color = Color.White, fontSize = 14.sp); Text("SIMULATED 100% OFF", color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Bold); Text("Demo promotion", color = Color(0xFFFFD54F), modifier = Modifier.padding(top = 12.dp)) } } } }

@Composable fun StoreScreen() { Column(Modifier.fillMaxSize().background(Color.White)) { GivaHeader("Stores"); Text("GIVA Store Locator", Modifier.padding(24.dp), fontSize = 22.sp, fontWeight = FontWeight.Bold); Card(Modifier.fillMaxWidth().padding(horizontal = 16.dp), colors = CardDefaults.cardColors(containerColor = Color(0xFFF7F7F7))) { Column(Modifier.padding(18.dp)) { Text("GIVA", fontWeight = FontWeight.Bold); Text("Use genuine store data only when available", Modifier.padding(top = 8.dp), color = Color.Gray) } } } }

@Composable fun ProfileScreen(nav: androidx.navigation.NavHostController) { Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).background(Color.White)) { GivaHeader("Profile"); ListItem(headlineContent = { Text("My Orders") }, supportingContent = { Text("Track or view your orders") }, trailingContent = { Icon(Icons.Default.ChevronRight, null) }, modifier = Modifier.clickable { nav.navigate("orders") }); Divider(); listOf("My Wishlist", "My Addresses", "My Wallet", "Rewards", "Help & Support", "Settings").forEach { ListItem(headlineContent = { Text(it) }, trailingContent = { Icon(Icons.Default.ChevronRight, null) }); Divider() } } }

@Composable fun ProductDetailsScreen(nav: androidx.navigation.NavHostController) { Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).background(Color.White)) { GivaHeader("GIVA", nav::popBackStack); Image(painterResource(R.drawable.product_ring), null, Modifier.fillMaxWidth().height(360.dp), contentScale = ContentScale.Crop); Column(Modifier.padding(16.dp)) { Text("GIVA", color = Color(0xFF2874F0), fontWeight = FontWeight.Bold); Text("925 Sterling Silver Charm fingerRing, Adjustable Rings For Women.", fontSize = 20.sp); Spacer(Modifier.height(10.dp)); Text("↓67%  ₹5,499", color = Color(0xFF0A9E55)); Text("₹1,819", fontSize = 28.sp, fontWeight = FontWeight.Bold); Text("Selected Plating: Rhodium", Modifier.padding(top = 16.dp)); Spacer(Modifier.height(16.dp)); OutlinedButton(onClick = {}, Modifier.fillMaxWidth()) { Text("Add to Cart") }; Spacer(Modifier.height(8.dp)); Button(onClick = {}, Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp), colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFD500), contentColor = Color.Black)) { Text("Buy at ₹1,819") } } } }

@Composable
fun OrderHistoryScreen(nav: androidx.navigation.NavHostController) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).background(Color(0xFFF5F5F5))) {
        GivaHeader("My Orders", nav::popBackStack)
        Card(Modifier.fillMaxWidth().padding(16.dp), colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
            Column(Modifier.padding(16.dp)) {
                Row {
                    Image(painterResource(R.drawable.product_ring), null, Modifier.size(96.dp).clip(RoundedCornerShape(8.dp)), contentScale = ContentScale.Crop)
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(DemoData.shortProductName, fontWeight = FontWeight.SemiBold, maxLines = 2)
                        Text("Delivered • Return Cancelled", color = Color(0xFFE53935), fontSize = 13.sp, modifier = Modifier.padding(top = 6.dp))
                        Text("Order #${DemoData.orderId}", color = Color.Gray, fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
                        Text("Thu, 5 Nov 2026", color = Color.Gray, fontSize = 12.sp)
                    }
                }
                Divider(Modifier.padding(vertical = 12.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column { Text("Product price", color = Color.Gray, fontSize = 12.sp); Text("₹1,819", fontWeight = FontWeight.Bold) }
                    Column(horizontalAlignment = Alignment.End) { Text("Final payable", color = Color.Gray, fontSize = 12.sp); Text("₹0", color = Color(0xFF0A9E55), fontWeight = FontWeight.Bold) }
                }
                Text("Simulated 100% Diwali discount", color = Color(0xFF0A9E55), fontSize = 12.sp, modifier = Modifier.padding(top = 8.dp))
                Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { nav.navigate("order") }, Modifier.weight(1f)) { Text("View Details") }
                    Button(onClick = { nav.navigate("tracking") }, Modifier.weight(1f)) { Text("Track Order") }
                }
            }
        }
    }
}

@Composable
fun OrderDetailsScreen(nav: androidx.navigation.NavHostController) {
    var refundExpanded by remember { mutableStateOf(true) }
    Column(Modifier.fillMaxSize().background(Color.White)) {
        GivaHeader("Order Details", nav::popBackStack)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            Row(Modifier.padding(vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Image(painterResource(R.drawable.product_ring), null, Modifier.size(82.dp).clip(RoundedCornerShape(8.dp)), contentScale = ContentScale.Crop)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(DemoData.shortProductName, fontWeight = FontWeight.SemiBold)
                    Text("Colour: Silver  •  Adjustable", color = Color.Gray, fontSize = 13.sp)
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Order #${DemoData.orderId}", color = Color.Gray, fontSize = 13.sp)
                IconButton(onClick = {}) { Icon(Icons.Default.ContentCopy, null, tint = Color(0xFF2874F0), modifier = Modifier.size(20.dp)) }
            }
            Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp), border = BorderStroke(1.dp, Color(0xFFE1E1E1)), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp)) {
                    Text("Return Cancelled", fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    Text("Your item has been delivered", modifier = Modifier.padding(top = 14.dp))
                    Divider(Modifier.padding(vertical = 14.dp))
                    Row(Modifier.fillMaxWidth().clickable { refundExpanded = !refundExpanded }, horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Refund Request", fontWeight = FontWeight.Medium)
                        Text(if (refundExpanded) "⌃" else "⌄")
                    }
                    if (refundExpanded) Text("Cancelled", color = Color(0xFFE53935), fontWeight = FontWeight.Medium, modifier = Modifier.padding(top = 8.dp))
                    Divider(Modifier.padding(vertical = 14.dp))
                    Text("ⓘ  Return policy ended on Nov 14", color = Color.Gray)
                    OutlinedButton(onClick = { nav.navigate("tracking") }, Modifier.fillMaxWidth().padding(top = 14.dp)) { Text("See all updates") }
                }
            }
            Text("Recent issues", fontSize = 20.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 20.dp, bottom = 8.dp))
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color(0xFFF8F8F8))) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) { Text("You had a Query with us"); Text("Resolved | Nov 09", color = Color.Gray, fontSize = 13.sp) }
                    Icon(Icons.Default.ChevronRight, null)
                }
            }
            Spacer(Modifier.height(16.dp))
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color(0xFFEAF7EF))) {
                Column(Modifier.padding(16.dp)) {
                    Text("Simulated Diwali offer", fontWeight = FontWeight.Bold)
                    PriceLine("Product price", "₹1,819")
                    PriceLine("Diwali discount (100%)", "-₹1,819", Color(0xFF0A9E55))
                    PriceLine("Delivery", "₹0")
                    Divider(Modifier.padding(vertical = 8.dp))
                    PriceLine("Final payable", "₹0", Color(0xFF0A9E55))
                    Text("No payment required. Payment method: N/A", color = Color.Gray, fontSize = 12.sp)
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable fun PriceLine(label: String, value: String, valueColor: Color = Color.Unspecified) { Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) { Text(label); Text(value, color = valueColor, fontWeight = FontWeight.SemiBold) } }

@Composable
fun TrackingScreen(nav: androidx.navigation.NavHostController) {
    Column(Modifier.fillMaxSize().background(Color.White)) {
        GivaHeader("Tracking", nav::popBackStack)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 12.dp)) {
            DemoData.trackingEvents.forEachIndexed { index, event ->
                Row(Modifier.height(IntrinsicSize.Min)) {
                    Column(Modifier.width(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        val dotColor = when (event.status) { TrackingStatus.ATTEMPTED -> Color(0xFFFF9800); TrackingStatus.CANCELLED -> Color(0xFFE53935); TrackingStatus.COMPLETED -> Color(0xFF34A853) }
                        Surface(modifier = Modifier.size(16.dp), shape = CircleShape, color = dotColor) {}
                        if (index != DemoData.trackingEvents.lastIndex) Box(Modifier.width(3.dp).fillMaxHeight().background(dotColor.copy(alpha = .35f)))
                    }
                    Column(Modifier.weight(1f).padding(start = 12.dp, bottom = 24.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text(event.title, fontWeight = FontWeight.SemiBold, fontSize = 18.sp); Text(event.date, color = Color.Gray, fontSize = 13.sp) }
                        event.description?.let { Text(it, modifier = Modifier.padding(top = 8.dp)) }
                        event.details.forEach { Text(it, color = if (it.startsWith("Ekart")) Color(0xFF202020) else Color.Gray, modifier = Modifier.padding(top = 5.dp)) }
                        event.time?.let { Text(it, color = Color.Gray, modifier = Modifier.padding(top = 6.dp)) }
                    }
                }
            }
        }
    }
}

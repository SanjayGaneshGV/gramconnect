export const locationData = {
  "Andhra Pradesh": {
    "Visakhapatnam": ["Gajuwaka", "Bheemunipatnam", "Pedagantyada", "Kommadi", "Anandapuram"],
    "Guntur": ["Tenali", "Narasaraopet", "Sattenapalle", "Piduguralla", "Chilakaluripet"],
    "Krishna": ["Machilipatnam", "Vijayawada Rural", "Nuzvid", "Gudivada", "Nandigama"],
    "Chittoor": ["Tirupati Rural", "Srikalahasti", "Puttur", "Nagari", "Madanapalle"],
  },
  "Tamil Nadu": {
    "Chennai": ["Ambattur", "Sholinganallur", "Manali", "Perambur", "Tiruvottiyur"],
    "Coimbatore": ["Pollachi", "Mettupalayam", "Anaimalai", "Sulur", "Kinathukadavu"],
    "Madurai": ["Thirumangalam", "Usilampatti", "Melur", "Peraiyur", "Vadipatti"],
    "Salem": ["Mettur", "Omalur", "Edappadi", "Valapady", "Attur"],
    "Thanjavur": ["Papanasam", "Kumbakonam", "Orathanadu", "Pattukkottai", "Peravurani"],
  },
  "Maharashtra": {
    "Pune": ["Haveli", "Mulshi", "Maval", "Bhor", "Velhe"],
    "Nashik": ["Dindori", "Igatpuri", "Peint", "Surgana", "Trimbakeshwar"],
    "Aurangabad": ["Paithan", "Gangapur", "Vaijapur", "Kannad", "Soegaon"],
    "Nagpur": ["Kamthi", "Hingna", "Ramtek", "Savner", "Katol"],
  },
  "Uttar Pradesh": {
    "Lucknow": ["Bakshi Ka Talab", "Malihabad", "Mohanlalganj", "Sarojinagar", "Chinhat"],
    "Varanasi": ["Pindra", "Rohania", "Arajiline", "Chiraigaon", "Harahua"],
    "Agra": ["Kheragarh", "Fatehabad", "Bah", "Etmadpur", "Kiraoli"],
    "Kanpur": ["Bilhaur", "Ghatampur", "Bhitargaon", "Sarbankheda", "Rasulabad"],
  },
  "Rajasthan": {
    "Jaipur": ["Amber", "Bassi", "Chaksu", "Dudu", "Jamwa Ramgarh"],
    "Jodhpur": ["Luni", "Bilara", "Bhopalgarh", "Osian", "Shergarh"],
    "Udaipur": ["Girwa", "Mavli", "Vallabhnagar", "Sarada", "Kotra"],
    "Bikaner": ["Kolayat", "Lunkaransar", "Nokha", "Poogal", "Khajuwala"],
  },
  "Gujarat": {
    "Ahmedabad": ["Daskroi", "Detroj-Rampura", "Dholka", "Dhandhuka", "Sanand"],
    "Surat": ["Choryasi", "Mangrol", "Mandvi", "Olpad", "Palsana"],
    "Vadodara": ["Savli", "Waghodiya", "Dabhoi", "Shinor", "Karjan"],
    "Rajkot": ["Gondal", "Jasdan", "Lodhika", "Paddhari", "Vinchhiya"],
  },
  "West Bengal": {
    "Kolkata": ["Barrackpore", "Bishnupur", "Basirhat", "Diamond Harbour", "Arambagh"],
    "Murshidabad": ["Berhampore", "Kandi", "Lalgola", "Raghunathganj", "Suti"],
    "Bardhaman": ["Kalna", "Katwa", "Memari", "Monteswar", "Raina"],
    "Hooghly": ["Arambagh", "Chanditala", "Chinsurah", "Goghat", "Pandua"],
  },
  "Karnataka": {
    "Bengaluru Urban": ["Anekal", "Bangalore South", "Bangalore North", "Yeshwanthpur", "Rajarajeshwari Nagar"],
    "Mysuru": ["Hunsur", "K.R. Nagar", "Periyapatna", "T. Narasipur", "Nanjangud"],
    "Belagavi": ["Athani", "Bailhongal", "Gokak", "Hukkeri", "Khanapur"],
    "Dharwad": ["Kundgol", "Navalgund", "Kalghatgi", "Kalaghatagi", "Hubli Rural"],
  },
  "Kerala": {
    "Thiruvananthapuram": ["Nedumangad", "Neyyattinkara", "Kattakada", "Chirayinkeezhu", "Varkala"],
    "Ernakulam": ["Aluva", "Kothamangalam", "Paravur", "Muvattupuzha", "Kunnathunad"],
    "Thrissur": ["Mukundapuram", "Chavakkad", "Kodungallur", "Chalakudy", "Thrissur"],
    "Kozhikode": ["Vadakara", "Koyilandy", "Balussery", "Thiruvambady", "Perambra"],
  },
  "Madhya Pradesh": {
    "Bhopal": ["Berasia", "Phanda", "Sehore", "Raisen", "Vidisha Rural"],
    "Indore": ["Depalpur", "Sanwer", "Hatod", "Mhow", "Simrol"],
    "Gwalior": ["Bhitarwar", "Dabra", "Morar", "Pichhore", "Bhander"],
    "Jabalpur": ["Katni Rural", "Patan", "Sihora", "Shahpura", "Kundam"],
  },
};

export const allStates = Object.keys(locationData);

export const getDistricts = (state) => state ? Object.keys(locationData[state] || {}) : [];

export const getVillages = (state, district) =>
  (state && district) ? (locationData[state]?.[district] || []) : [];

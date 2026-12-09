/**
 * Comprehensive Indian College & University directory mapped by city/town and state.
 * GLA University, Mathura is ALWAYS guaranteed to appear first when Mathura is selected.
 */

export const COLLEGES_BY_CITY: Record<string, string[]> = {
  // Uttar Pradesh — Mathura (GLA University, Mathura MUST appear first)
  Mathura: [
    'GLA University, Mathura',
    'BSA College of Engineering & Technology, Mathura',
    'Sanskriti University, Mathura',
    'Rajiv Academy for Technology & Management, Mathura',
    'GL Bajaj Group of Institutions, Mathura',
    'Hindustan Institute of Management & Computer Studies, Farah',
    'K.R. (P.G.) College, Mathura',
  ],
  Vrindavan: [
    'GLA University (City Outreach), Mathura',
    'Institute of Oriental Philosophy, Vrindavan',
  ],
  Agra: [
    'Dayalbagh Educational Institute (Deemed University), Agra',
    'Dr. Bhimrao Ambedkar University, Agra',
    'Institute of Engineering & Technology (IET), Khandari, Agra',
    'Hindustan College of Science & Technology, Agra',
    'Raja Balwant Singh Engineering Technical Campus, Bichpuri',
    'St. John’s College, Agra',
  ],
  Aligarh: [
    'Aligarh Muslim University (AMU), Aligarh',
    'Zakir Husain College of Engineering & Technology (ZHCET), Aligarh',
    'Mangalayatan University, Aligarh',
  ],
  Noida: [
    'Amity University, Noida',
    'Jaypee Institute of Information Technology (JIIT), Noida',
    'JSS Academy of Technical Education, Noida',
    'Maharishi University of Information Technology, Noida',
  ],
  'Greater Noida': [
    'Galgotias University, Greater Noida',
    'Sharda University, Greater Noida',
    'GL Bajaj Institute of Technology & Management, Greater Noida',
    'Bennett University, Greater Noida',
    'Gautam Buddha University, Greater Noida',
    'NIET (Noida Institute of Engineering and Technology), Greater Noida',
  ],
  Ghaziabad: [
    'AKGEC (Ajay Kumar Garg Engineering College), Ghaziabad',
    'KIET Group of Institutions, Ghaziabad',
    'ABES Engineering College, Ghaziabad',
    'IMS Engineering College, Ghaziabad',
  ],
  Lucknow: [
    'University of Lucknow',
    'Indian Institute of Management (IIM), Lucknow',
    'Institute of Engineering & Technology (IET), Lucknow',
    'Babasaheb Bhimrao Ambedkar University (BBAU), Lucknow',
    'Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow',
    'Integral University, Lucknow',
    'Babu Banarasi Das University, Lucknow',
  ],
  Kanpur: [
    'Indian Institute of Technology (IIT), Kanpur',
    'Harcourt Butler Technical University (HBTU), Kanpur',
    'Chhatrapati Shahu Ji Maharaj University, Kanpur',
    'Pranveer Singh Institute of Technology (PSIT), Kanpur',
  ],
  Varanasi: [
    'Banaras Hindu University (BHU), Varanasi',
    'Indian Institute of Technology (IIT-BHU), Varanasi',
    'Mahatma Gandhi Kashi Vidyapith, Varanasi',
  ],
  Prayagraj: [
    'Motilal Nehru National Institute of Technology (MNNIT), Prayagraj',
    'Indian Institute of Information Technology (IIIT), Allahabad',
    'University of Allahabad',
    'SHUATS (Sam Higginbottom University), Prayagraj',
  ],
  Meerut: [
    'Chaudhary Charan Singh University, Meerut',
    'Meerut Institute of Engineering & Technology (MIET), Meerut',
    'Swami Vivekanand Subharti University, Meerut',
  ],
  Jhansi: [
    'Bundelkhand University, Jhansi',
    'Bundelkhand Institute of Engineering & Technology (BIET), Jhansi',
  ],
  Gorakhpur: [
    'Madan Mohan Malaviya University of Technology (MMMUT), Gorakhpur',
    'Deen Dayal Upadhyaya Gorakhpur University',
  ],
  Bareilly: [
    'Mahatma Jyotiba Phule Rohilkhand University, Bareilly',
    'Invertis University, Bareilly',
  ],

  // Delhi
  'New Delhi': [
    'Indian Institute of Technology (IIT), Delhi',
    'University of Delhi (North & South Campus)',
    'Jawaharlal Nehru University (JNU), New Delhi',
    'Jamia Millia Islamia, New Delhi',
    'Netaji Subhas University of Technology (NSUT), Dwarka',
    'Indraprastha Institute of Information Technology (IIIT-D), Delhi',
    'Guru Gobind Singh Indraprastha University (GGSIPU)',
  ],
  Rohini: [
    'Delhi Technological University (DTU), Rohini',
    'Maharaja Agrasen Institute of Technology (MAIT), Rohini',
  ],
  Dwarka: [
    'Netaji Subhas University of Technology (NSUT), Dwarka',
    'Guru Gobind Singh Indraprastha University (GGSIPU), Dwarka',
  ],
  'Civil Lines': [
    'University of Delhi (North Campus)',
    'Indira Gandhi Delhi Technical University for Women (IGDTUW)',
  ],
  Okhla: [
    'IIIT Delhi, Okhla',
    'Jamia Millia Islamia, Okhla',
  ],

  // Maharashtra
  Mumbai: [
    'Indian Institute of Technology (IIT), Bombay',
    'University of Mumbai',
    'Veermata Jijabai Technological Institute (VJTI), Mumbai',
    'Institute of Chemical Technology (ICT), Mumbai',
    'SVKM’s NMIMS University, Mumbai',
    'Sardar Patel Institute of Technology (SPIT), Mumbai',
  ],
  Pune: [
    'Savitribai Phule Pune University (SPPU)',
    'COEP Technological University, Pune',
    'Pune Institute of Computer Technology (PICT), Pune',
    'MIT World Peace University, Pune',
    'Symbiosis International University, Pune',
    'Vishwakarma Institute of Technology (VIT), Pune',
  ],
  Nagpur: [
    'Visvesvaraya National Institute of Technology (VNIT), Nagpur',
    'Indian Institute of Information Technology (IIIT), Nagpur',
    'Rashtrasant Tukadoji Maharaj Nagpur University',
    'Ramdeobaba University (RCOEM), Nagpur',
  ],
  'Navi Mumbai': [
    'DY Patil Deemed to be University, Navi Mumbai',
    'Bharati Vidyapeeth College of Engineering, Navi Mumbai',
  ],

  // Karnataka
  Bengaluru: [
    'Indian Institute of Science (IISc), Bengaluru',
    'International Institute of Information Technology (IIIT-B), Bengaluru',
    'R.V. College of Engineering (RVCE), Bengaluru',
    'PES University, Bengaluru',
    'B.M.S. College of Engineering (BMSCE), Bengaluru',
    'M.S. Ramaiah Institute of Technology (MSRIT), Bengaluru',
    'Christ University, Bengaluru',
  ],
  Manipal: [
    'Manipal Institute of Technology (MIT), Manipal',
    'Manipal Academy of Higher Education (MAHE)',
  ],
  Surathkal: ['National Institute of Technology Karnataka (NITK), Surathkal'],
  Mangaluru: ['Mangalore University', 'St. Joseph Engineering College, Mangaluru'],
  Mysuru: ['University of Mysore', 'JSS Science and Technology University, Mysuru'],
  Belagavi: ['Visvesvaraya Technological University (VTU), Belagavi', 'KLE Technological University'],
  Hubballi: ['KLE Technological University, Hubballi', 'IIIT Dharwad'],
  Dharwad: ['Indian Institute of Technology (IIT), Dharwad', 'Karnatak University, Dharwad'],

  // Tamil Nadu
  Chennai: [
    'Indian Institute of Technology (IIT), Madras',
    'Anna University (CEG Guindy), Chennai',
    'Loyola College, Chennai',
    'Sri Sivasubramaniya Nadar (SSN) College of Engineering, Chennai',
    'Madras Christian College, Chennai',
  ],
  Kattankulathur: ['SRM Institute of Science and Technology, Kattankulathur'],
  Vellore: ['Vellore Institute of Technology (VIT), Vellore', 'Christian Medical College (CMC), Vellore'],
  Tiruchirappalli: [
    'National Institute of Technology (NIT), Tiruchirappalli',
    'Bharathidasan University, Tiruchirappalli',
  ],
  Coimbatore: [
    'PSG College of Technology, Coimbatore',
    'Amrita Vishwa Vidyapeetham, Coimbatore',
    'Coimbatore Institute of Technology (CIT)',
  ],
  Madurai: ['Madurai Kamaraj University', 'Thiagarajar College of Engineering, Madurai'],

  // Telangana & Andhra Pradesh
  Hyderabad: [
    'International Institute of Information Technology (IIIT), Hyderabad',
    'Indian Institute of Technology (IIT), Hyderabad',
    'University of Hyderabad',
    'Osmania University, Hyderabad',
    'JNTU Hyderabad',
    'BITS Pilani, Hyderabad Campus',
    'CBIT (Chaitanya Bharathi Institute of Technology), Hyderabad',
  ],
  Warangal: ['National Institute of Technology (NIT), Warangal', 'Kakatiya University, Warangal'],
  Visakhapatnam: ['Andhra University, Visakhapatnam', 'GITAM Deemed to be University, Visakhapatnam'],
  Vijayawada: ['KL University (Koneru Lakshmaiah Education Foundation)', 'VR Siddhartha Engineering College'],
  Tirupati: ['Indian Institute of Technology (IIT), Tirupati', 'Sri Venkateswara University, Tirupati'],
  Mangalagiri: ['SRM University AP, Amaravati', 'VIT-AP University, Amaravati'],

  // Rajasthan
  Jaipur: [
    'Malaviya National Institute of Technology (MNIT), Jaipur',
    'The LNM Institute of Information Technology (LNMIIT), Jaipur',
    'Manipal University Jaipur',
    'University of Rajasthan, Jaipur',
  ],
  Pilani: ['Birla Institute of Technology and Science (BITS), Pilani'],
  Jodhpur: ['Indian Institute of Technology (IIT), Jodhpur', 'MBM University, Jodhpur'],
  Udaipur: ['Indian Institute of Management (IIM), Udaipur', 'Mohanlal Sukhadia University, Udaipur'],
  Kota: ['Indian Institute of Information Technology (IIIT), Kota', 'Rajasthan Technical University, Kota'],

  // Gujarat
  Ahmedabad: [
    'Indian Institute of Management (IIM), Ahmedabad',
    'Ahmedabad University',
    'Nirma University, Ahmedabad',
    'LD College of Engineering, Ahmedabad',
    'Gujarat University, Ahmedabad',
  ],
  Gandhinagar: [
    'Indian Institute of Technology (IIT), Gandhinagar',
    'DA-IICT (Dhirubhai Ambedkar Institute), Gandhinagar',
    'Pandit Deendayal Energy University (PDEU), Gandhinagar',
  ],
  Surat: ['Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat', 'Veer Narmad South Gujarat University'],
  Vadodara: ['Maharaja Sayajirao University (MSU) of Baroda', 'Parul University, Vadodara'],
  'Vallabh Vidyanagar': ['Sardar Patel University, Vallabh Vidyanagar', 'Birla Vishvakarma Mahavidyalaya (BVM)'],

  // West Bengal
  Kolkata: [
    'Jadavpur University, Kolkata',
    'University of Calcutta',
    'Presidency University, Kolkata',
    'St. Xavier’s College, Kolkata',
    'Heritage Institute of Technology, Kolkata',
    'Institute of Engineering & Management (IEM), Kolkata',
  ],
  Howrah: ['Indian Institute of Engineering Science and Technology (IIEST), Shibpur'],
  Kharagpur: ['Indian Institute of Technology (IIT), Kharagpur'],
  Durgapur: ['National Institute of Technology (NIT), Durgapur'],
  Kalyani: ['Indian Institute of Information Technology (IIIT), Kalyani', 'University of Kalyani'],

  // Punjab, Chandigarh, Haryana, Himachal, Uttarakhand, J&K
  Chandigarh: [
    'Panjab University, Chandigarh',
    'Punjab Engineering College (PEC), Chandigarh',
    'University Institute of Engineering and Technology (UIET), Chandigarh',
  ],
  'Mohali (SAS Nagar)': ['IISER Mohali', 'Chandigarh University, Gharuan'],
  Patiala: ['Thapar Institute of Engineering and Technology, Patiala', 'Punjabi University, Patiala'],
  Jalandhar: ['Dr. B.R. Ambedkar National Institute of Technology (NIT), Jalandhar'],
  Phagwara: ['Lovely Professional University (LPU), Phagwara'],
  Amritsar: ['Guru Nanak Dev University, Amritsar'],
  Ropar: ['Indian Institute of Technology (IIT), Ropar'],
  Rupnagar: ['Indian Institute of Technology (IIT), Ropar'],
  Kurukshetra: ['National Institute of Technology (NIT), Kurukshetra', 'Kurukshetra University'],
  Gurugram: ['MDI Gurgaon', 'Amity University Gurugram', 'The NorthCap University, Gurugram'],
  Faridabad: ['J.C. Bose University of Science and Technology (YMCA), Faridabad'],
  Sonipat: ['Ashoka University, Sonipat', 'O.P. Jindal Global University, Sonipat', 'DCRUST Murthal'],
  Rohtak: ['Maharshi Dayanand University (MDU), Rohtak', 'IIM Rohtak'],
  Mandi: ['Indian Institute of Technology (IIT), Mandi'],
  Hamirpur: ['National Institute of Technology (NIT), Hamirpur'],
  Shimla: ['Himachal Pradesh University, Shimla'],
  Waknaghat: ['Jaypee University of Information Technology (JUIT), Waknaghat'],
  Roorkee: ['Indian Institute of Technology (IIT), Roorkee'],
  Dehradun: [
    'UPES (University of Petroleum and Energy Studies), Dehradun',
    'Graphic Era Deemed to be University, Dehradun',
    'DIT University, Dehradun',
  ],
  Srinagar: ['National Institute of Technology (NIT), Srinagar', 'University of Kashmir'],
  Jammu: ['Indian Institute of Technology (IIT), Jammu', 'University of Jammu'],
  Katra: ['Shri Mata Vaishno Devi University (SMVDU), Katra'],

  // Bihar, Jharkhand, Odisha, Chhattisgarh, Madhya Pradesh
  Patna: [
    'Indian Institute of Technology (IIT), Patna',
    'National Institute of Technology (NIT), Patna',
    'Patna University',
    'Chanakya National Law University, Patna',
  ],
  Bihta: ['Indian Institute of Technology (IIT), Patna (Bihta Campus)'],
  Gaya: ['Central University of South Bihar, Gaya', 'Gaya College of Engineering'],
  Bhagalpur: ['Indian Institute of Information Technology (IIIT), Bhagalpur', 'Bhagalpur College of Engineering'],
  Muzaffarpur: ['Muzaffarpur Institute of Technology (MIT)', 'Babasaheb Bhimrao Ambedkar Bihar University'],
  Ranchi: [
    'Birla Institute of Technology (BIT), Mesra',
    'Indian Institute of Information Technology (IIIT), Ranchi',
    'Ranchi University',
  ],
  Mesra: ['Birla Institute of Technology (BIT), Mesra'],
  Dhanbad: ['Indian Institute of Technology (IIT-ISM), Dhanbad'],
  Jamshedpur: ['National Institute of Technology (NIT), Jamshedpur', 'XLRI Xavier School of Management'],
  Bhubaneswar: [
    'Indian Institute of Technology (IIT), Bhubaneswar',
    'KIIT Deemed to be University, Bhubaneswar',
    'Siksha ‘O’ Anusandhan (SOA), Bhubaneswar',
    'College of Engineering and Technology (OUTR), Bhubaneswar',
  ],
  Rourkela: ['National Institute of Technology (NIT), Rourkela'],
  Cuttack: ['Ravenshaw University, Cuttack', 'National Law University Odisha, Cuttack'],
  Raipur: ['National Institute of Technology (NIT), Raipur', 'IIIT Naya Raipur', 'Pandit Ravishankar Shukla University'],
  Bhilai: ['Indian Institute of Technology (IIT), Bhilai', 'Bhilai Institute of Technology, Durg'],
  Bhopal: [
    'Maulana Azad National Institute of Technology (MANIT), Bhopal',
    'IISER Bhopal',
    'IIIT Bhopal',
    'Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal',
  ],
  Indore: [
    'Indian Institute of Technology (IIT), Indore',
    'Indian Institute of Management (IIM), Indore',
    'Devi Ahilya Vishwavidyalaya (DAVV), Indore',
    'SGSITS (Shri Govindram Seksaria Institute), Indore',
  ],
  Gwalior: [
    'ABV-IIITM (Atal Bihari Vajpayee IIITM), Gwalior',
    'Madhav Institute of Technology and Science (MITS), Gwalior',
  ],
  Jabalpur: ['PDPM IIITDM Jabalpur', 'Jabalpur Engineering College (JEC)'],

  // North-East & Goa & Puducherry
  Guwahati: [
    'Indian Institute of Technology (IIT), Guwahati',
    'Gauhati University',
    'Assam Engineering College, Guwahati',
  ],
  Silchar: ['National Institute of Technology (NIT), Silchar', 'Assam University, Silchar'],
  Tezpur: ['Tezpur University (Central University)'],
  Shillong: ['North-Eastern Hill University (NEHU), Shillong', 'NIT Meghalaya', 'IIM Shillong'],
  Agartala: ['National Institute of Technology (NIT), Agartala', 'Tripura University'],
  Imphal: ['National Institute of Technology (NIT), Manipur', 'Manipur University'],
  Aizawl: ['Mizoram University', 'National Institute of Technology (NIT), Mizoram'],
  Gangtok: ['Sikkim University', 'Sikkim Manipal Institute of Technology (SMIT)'],
  Itanagar: ['National Institute of Technology (NIT), Arunachal Pradesh', 'Rajiv Gandhi University'],
  Panaji: ['Goa University', 'Goa Engineering College'],
  Ponda: ['National Institute of Technology (NIT), Goa'],
  Zuarinagar: ['BITS Pilani, K.K. Birla Goa Campus'],
  Puducherry: ['Pondicherry University', 'Puducherry Technological University'],
  Karaikal: ['National Institute of Technology (NIT), Puducherry'],
};

const STATE_FALLBACK_COLLEGES: Record<string, string[]> = {
  'Uttar Pradesh': [
    'Dr. A.P.J. Abdul Kalam Technical University (AKTU) Affiliated College',
    'State Government Degree / Engineering College',
  ],
  Bihar: ['Bihar Engineering University (BEU) Affiliated College', 'State University Constituent College'],
  Maharashtra: ['State Engineering / Polytechnic Institute', 'District Degree College'],
  Karnataka: ['VTU Affiliated Engineering College', 'Government First Grade College'],
  'Tamil Nadu': ['Anna University Affiliated Engineering College', 'Government Arts & Science College'],
  Rajasthan: ['Rajasthan Technical University (RTU) Affiliated College', 'Government College'],
  'Madhya Pradesh': ['RGPV Affiliated Engineering College', 'Government Autonomous College'],
  Gujarat: ['Gujarat Technological University (GTU) Affiliated College'],
  'West Bengal': ['MAKAUT Affiliated Engineering College', 'State Degree College'],
};

export function getCollegesForCity(city: string, state: string): string[] {
  const exact = COLLEGES_BY_CITY[city] || [];
  const stateFallback = STATE_FALLBACK_COLLEGES[state] || [];

  const combined = Array.from(new Set([...exact, ...stateFallback]));

  if (city.toLowerCase() === 'mathura') {
    const gla = 'GLA University, Mathura';
    const others = combined
      .filter((c) => c !== gla)
      .sort((a, b) => a.localeCompare(b, 'en-IN'));
    return [gla, ...others];
  }

  return combined.sort((a, b) => a.localeCompare(b, 'en-IN'));
}

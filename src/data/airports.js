import { calculateDistance } from '../utils/distance';

export const majorAirports = [
  { name: 'Indira Gandhi International Airport', code: 'DEL', city: 'New Delhi', lat: 28.5562, lng: 77.1 },
  { name: 'Hindon Airport', code: 'HDO', city: 'Ghaziabad', lat: 28.7075, lng: 77.3587 },
  { name: 'Chhatrapati Shivaji Maharaj International Airport', code: 'BOM', city: 'Mumbai', lat: 19.0896, lng: 72.8656 },
  { name: 'Goa Dabolim Airport', code: 'GOI', city: 'Goa', lat: 15.3808, lng: 73.8314 },
  { name: 'Manohar International Airport', code: 'GOX', city: 'Goa', lat: 15.7443, lng: 73.8606 },
  { name: 'Kempegowda International Airport Bengaluru', code: 'BLR', city: 'Bengaluru', lat: 13.1986, lng: 77.7066 },
  { name: 'Rajiv Gandhi International Airport', code: 'HYD', city: 'Hyderabad', lat: 17.2403, lng: 78.4294 },
  { name: 'Chennai International Airport', code: 'MAA', city: 'Chennai', lat: 12.9941, lng: 80.1709 },
  { name: 'Netaji Subhas Chandra Bose International Airport', code: 'CCU', city: 'Kolkata', lat: 22.6547, lng: 88.4467 },
  { name: 'Cochin International Airport', code: 'COK', city: 'Kochi', lat: 10.151, lng: 76.4019 },
  { name: 'Calicut International Airport', code: 'CCJ', city: 'Kozhikode', lat: 11.1368, lng: 75.9553 },
  { name: 'Kannur International Airport', code: 'CNN', city: 'Kannur', lat: 11.9186, lng: 75.5472 },
  { name: 'Thiruvananthapuram International Airport', code: 'TRV', city: 'Thiruvananthapuram', lat: 8.4821, lng: 76.9201 },
  { name: 'Sardar Vallabhbhai Patel International Airport', code: 'AMD', city: 'Ahmedabad', lat: 23.0772, lng: 72.6347 },
  { name: 'Surat Airport', code: 'STV', city: 'Surat', lat: 21.1141, lng: 72.7418 },
  { name: 'Vadodara Airport', code: 'BDQ', city: 'Vadodara', lat: 22.3362, lng: 73.2263 },
  { name: 'Rajkot International Airport', code: 'HSR', city: 'Rajkot', lat: 22.378, lng: 71.042 },
  { name: 'Bhuj Airport', code: 'BHJ', city: 'Bhuj', lat: 23.2878, lng: 69.6701 },
  { name: 'Jaipur International Airport', code: 'JAI', city: 'Jaipur', lat: 26.8242, lng: 75.8122 },
  { name: 'Udaipur Airport', code: 'UDR', city: 'Udaipur', lat: 24.6177, lng: 73.8961 },
  { name: 'Jodhpur Airport', code: 'JDH', city: 'Jodhpur', lat: 26.2511, lng: 73.0489 },
  { name: 'Shaheed Bhagat Singh International Airport', code: 'IXC', city: 'Chandigarh', lat: 30.6735, lng: 76.7885 },
  { name: 'Guru Ram Dass Jee International Airport', code: 'ATQ', city: 'Amritsar', lat: 31.7096, lng: 74.7973 },
  { name: 'Chaudhary Charan Singh International Airport', code: 'LKO', city: 'Lucknow', lat: 26.7606, lng: 80.8893 },
  { name: 'Lal Bahadur Shastri International Airport', code: 'VNS', city: 'Varanasi', lat: 25.4524, lng: 82.8593 },
  { name: 'Prayagraj Airport', code: 'IXD', city: 'Prayagraj', lat: 25.4401, lng: 81.7339 },
  { name: 'Jolly Grant Airport', code: 'DED', city: 'Dehradun', lat: 30.1897, lng: 78.1803 },
  { name: 'Jammu Airport', code: 'IXJ', city: 'Jammu', lat: 32.6891, lng: 74.8374 },
  { name: 'Srinagar Airport', code: 'SXR', city: 'Srinagar', lat: 33.9871, lng: 74.7743 },
  { name: 'Kushok Bakula Rimpochee Airport', code: 'IXL', city: 'Leh', lat: 34.1359, lng: 77.5465 },
  { name: 'Kullu Manali Airport', code: 'KUU', city: 'Bhuntar', lat: 31.8767, lng: 77.1544 },
  { name: 'Kangra Airport', code: 'DHM', city: 'Dharamshala', lat: 32.1651, lng: 76.2634 },
  { name: 'Agra Airport', code: 'AGR', city: 'Agra', lat: 27.1558, lng: 77.9609 },
  { name: 'Gwalior Airport', code: 'GWL', city: 'Gwalior', lat: 26.2933, lng: 78.2278 },
  { name: 'Khajuraho Airport', code: 'HJR', city: 'Khajuraho', lat: 24.8172, lng: 79.9186 },
  { name: 'Devi Ahilyabai Holkar Airport', code: 'IDR', city: 'Indore', lat: 22.7218, lng: 75.8011 },
  { name: 'Raja Bhoj Airport', code: 'BHO', city: 'Bhopal', lat: 23.2875, lng: 77.3374 },
  { name: 'Dr. Babasaheb Ambedkar International Airport', code: 'NAG', city: 'Nagpur', lat: 21.0922, lng: 79.0472 },
  { name: 'Jabalpur Airport', code: 'JLR', city: 'Jabalpur', lat: 23.1778, lng: 80.052 },
  { name: 'Swami Vivekananda Airport', code: 'RPR', city: 'Raipur', lat: 21.1804, lng: 81.7388 },
  { name: 'Aurangabad Airport', code: 'IXU', city: 'Aurangabad', lat: 19.863, lng: 75.3981 },
  { name: 'Shirdi Airport', code: 'SAG', city: 'Shirdi', lat: 19.6889, lng: 74.3789 },
  { name: 'Mangaluru International Airport', code: 'IXE', city: 'Mangaluru', lat: 12.9613, lng: 74.8901 },
  { name: 'Hubballi Airport', code: 'HBX', city: 'Hubballi', lat: 15.3617, lng: 75.0849 },
  { name: 'Belagavi Airport', code: 'IXG', city: 'Belagavi', lat: 15.8593, lng: 74.6183 },
  { name: 'Mysore Airport', code: 'MYQ', city: 'Mysuru', lat: 12.2301, lng: 76.6558 },
  { name: 'Coimbatore International Airport', code: 'CJB', city: 'Coimbatore', lat: 11.029, lng: 77.0434 },
  { name: 'Tiruchirappalli International Airport', code: 'TRZ', city: 'Tiruchirappalli', lat: 10.7654, lng: 78.7097 },
  { name: 'Madurai Airport', code: 'IXM', city: 'Madurai', lat: 9.8345, lng: 78.0934 },
  { name: 'Tirupati Airport', code: 'TIR', city: 'Tirupati', lat: 13.6325, lng: 79.5433 },
  { name: 'Vijayawada International Airport', code: 'VGA', city: 'Vijayawada', lat: 16.5304, lng: 80.7968 },
  { name: 'Visakhapatnam Airport', code: 'VTZ', city: 'Visakhapatnam', lat: 17.7212, lng: 83.2245 },
  { name: 'Rajahmundry Airport', code: 'RJA', city: 'Rajahmundry', lat: 17.1104, lng: 81.8185 },
  { name: 'Biju Patnaik International Airport', code: 'BBI', city: 'Bhubaneswar', lat: 20.2444, lng: 85.8178 },
  { name: 'Jay Prakash Narayan International Airport', code: 'PAT', city: 'Patna', lat: 25.5913, lng: 85.088 },
  { name: 'Gaya Airport', code: 'GAY', city: 'Gaya', lat: 24.7443, lng: 84.9512 },
  { name: 'Darbhanga Airport', code: 'DBR', city: 'Darbhanga', lat: 26.1947, lng: 85.9173 },
  { name: 'Birsa Munda Airport', code: 'IXR', city: 'Ranchi', lat: 23.3143, lng: 85.3217 },
  { name: 'Deoghar Airport', code: 'DGH', city: 'Deoghar', lat: 24.4468, lng: 86.7047 },
  { name: 'Veer Surendra Sai Airport', code: 'JRG', city: 'Jharsuguda', lat: 21.9135, lng: 84.0504 },
  { name: 'Bagdogra Airport', code: 'IXB', city: 'Bagdogra', lat: 26.6812, lng: 88.3286 },
  { name: 'Lokpriya Gopinath Bordoloi International Airport', code: 'GAU', city: 'Guwahati', lat: 26.1061, lng: 91.5859 },
  { name: 'Bir Tikendrajit International Airport', code: 'IMF', city: 'Imphal', lat: 24.7601, lng: 93.8967 },
  { name: 'Dibrugarh Airport', code: 'DIB', city: 'Dibrugarh', lat: 27.4839, lng: 95.0169 },
  { name: 'Maharaja Bir Bikram Airport', code: 'IXA', city: 'Agartala', lat: 23.8869, lng: 91.2404 },
  { name: 'Silchar Airport', code: 'IXS', city: 'Silchar', lat: 24.9129, lng: 92.9787 },
  { name: 'Jorhat Airport', code: 'JRH', city: 'Jorhat', lat: 26.7315, lng: 94.1755 },
  { name: 'Dimapur Airport', code: 'DMU', city: 'Dimapur', lat: 25.8839, lng: 93.7711 },
  { name: 'Lengpui Airport', code: 'AJL', city: 'Aizawl', lat: 23.8406, lng: 92.6197 },
  { name: 'Shillong Airport', code: 'SHL', city: 'Shillong', lat: 25.7036, lng: 91.9787 },
  { name: 'Veer Savarkar International Airport', code: 'IXZ', city: 'Port Blair', lat: 11.6412, lng: 92.7297 },
];

function sortByAirportDistance(first, second) {
  if (first.distance !== second.distance) {
    return first.distance - second.distance;
  }

  return first.name.localeCompare(second.name);
}

export function getNearestAirports(userLat, userLng) {
  const airportsWithDistance = majorAirports
    .map((airport) => ({
      ...airport,
      distance: Number(calculateDistance(userLat, userLng, airport.lat, airport.lng).toFixed(1)),
    }))
    .sort(sortByAirportDistance);
  const nearbyAirports = airportsWithDistance.filter((airport) => airport.distance <= 150);

  if (nearbyAirports.length >= 2) {
    return nearbyAirports.slice(0, 2);
  }

  if (nearbyAirports.length === 1) {
    return nearbyAirports;
  }

  return airportsWithDistance.slice(0, 1);
}

// Интеграционный пример: прямой gRPC-запрос к engagement-service.
// Запуск: cargo run --example read_engagement
use engagement_service::grpc::pb::{
    engagement_service_client::EngagementServiceClient, GetEngagementRequest,
};
use tonic::Request;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut client = EngagementServiceClient::connect("http://localhost:50057").await?;

    let request = Request::new(GetEngagementRequest {
        target_type: "photo".into(),
        target_id: 1,
        user_id: "test-user-1".into(),
    });

    let response = client.get_engagement(request).await?;
    let summary = response.into_inner();

    println!(
        "rating_count={} rating_avg={:.2} likes_count={} my_rating={:?} my_liked={}",
        summary.rating_count,
        summary.rating_avg,
        summary.likes_count,
        summary.my_rating,
        summary.my_liked
    );

    Ok(())
}

from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Payment, PaymentGateway, PaymentStatus, User
from app.api.schemas.payment import PaymentCreate
from sqlmodel import select
from fastapi import HTTPException, status

from app.utils import generate_mock_ids


class PaymentService:
    async def create_payment(
        self,
        session: AsyncSession,
        data: PaymentCreate,
        user_id: str,
        order_id: str,
        amount: float,
    ):
        gateway = PaymentGateway(data.gateway)

        if gateway == PaymentGateway.mock:
            # Mock gateway: succeed by default. Pass simulate_success=false to
            # force a declined payment (useful for testing the failure path).
            is_success = (
                True if data.simulate_success is None else data.simulate_success
            )

            payment_status = (
                PaymentStatus.success if is_success else PaymentStatus.failed
            )

            pg_order_id, pg_payment_id, pg_signature = generate_mock_ids()

        elif gateway == PaymentGateway.razorpay:
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail="Razorpay is not available yet. Use the mock gateway.",
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported payment gateway!",
            )

        payment = Payment(
            order_id=order_id,
            user_id=user_id,
            amount=amount,
            status=payment_status,
            is_paid=(payment_status == PaymentStatus.success),
            payment_gateway=gateway,
            pg_order_id=pg_order_id,
            pg_payment_id=pg_payment_id,
            pg_signature=pg_signature,
        )

        # The caller owns the transaction so a failed payment can be rolled back
        # together with the rest of the checkout.
        session.add(payment)
        await session.flush()
        await session.refresh(payment)

        return payment

    async def get_payment_by_order_id(
        self, session: AsyncSession, order_id: str, user_id: str
    ):
        statement = select(Payment).where(
            Payment.order_id == order_id, Payment.user_id == user_id
        )
        result = await session.execute(statement)

        return result.scalar_one_or_none()

    async def list_payments_by_user(self, session: AsyncSession, user_id: str):
        statement = select(Payment).where(Payment.user_id == user_id)
        result = await session.execute(statement)

        return result.scalars().all()

    async def list_all_payments_for_admin(
        self,
        session: AsyncSession,
        *,
        status_filter: PaymentStatus | None = None,
        gateway: PaymentGateway | None = None,
    ) -> list[dict]:
        statement = select(Payment)

        if status_filter is not None:
            statement = statement.where(Payment.status == status_filter)

        if gateway is not None:
            statement = statement.where(Payment.payment_gateway == gateway)

        statement = statement.order_by(Payment.created_at.desc())

        result = await session.execute(statement)
        payments = result.scalars().all()

        users_map: dict = {}
        user_ids = {payment.user_id for payment in payments}

        if user_ids:
            user_statement = select(User).where(User.id.in_(user_ids))
            user_result = await session.execute(user_statement)
            users_map = {user.id: user for user in user_result.scalars().all()}

        items = []
        for payment in payments:
            user = users_map.get(payment.user_id)
            items.append(
                {
                    "id": payment.id,
                    "order_id": payment.order_id,
                    "amount": payment.amount,
                    "status": payment.status,
                    "is_paid": payment.is_paid,
                    "payment_gateway": payment.payment_gateway,
                    "pg_order_id": payment.pg_order_id,
                    "pg_payment_id": payment.pg_payment_id,
                    "pg_signature": payment.pg_signature,
                    "created_at": payment.created_at,
                    "updated_at": payment.updated_at,
                    "user_name": user.name if user else "Unknown customer",
                    "user_email": user.email if user else "",
                }
            )

        return items


payment_service = PaymentService()

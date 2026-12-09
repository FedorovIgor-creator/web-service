from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [('api', '0001_initial')]

    operations = [
        migrations.AddField(model_name='user', name='lat',
                            field=models.FloatField(blank=True, null=True, help_text='Широта (геопозиция пользователя)')),
        migrations.AddField(model_name='user', name='lng',
                            field=models.FloatField(blank=True, null=True, help_text='Долгота (геопозиция пользователя)')),
    ]
